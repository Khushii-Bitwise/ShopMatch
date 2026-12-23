const mongoose = require("mongoose");
const AnalyticsEvent = require("../models/AnalyticsEvent");
const OrderAttribution = require("../models/OrderAttribution");
const Product = require("../models/Product");
const LandingPage = require("../models/LandingPage");
const Quiz = require("../models/Quiz");

const ALLOWED_EVENTS = new Set([
  "page_view",
  "quiz_started",
  "quiz_start",
  "question_answered",
  "quiz_completed",
  "quiz_complete",
  "products_recommended",
  "product_clicked",
  "add_to_cart",
  "bundle_add_to_cart",
  "checkout_started",
  "order_placed",
  "order_attributed",
]);

const sessionRateMap = new Map();
const MAX_RATE_ENTRIES = 5000;
function isRateLimited(sessionId) {
  const now = Date.now();
  if (sessionRateMap.size >= MAX_RATE_ENTRIES) {
    for (const [k, v] of sessionRateMap) {
      if (now - v.windowStart > 60000) sessionRateMap.delete(k);
    }
    if (sessionRateMap.size >= MAX_RATE_ENTRIES) sessionRateMap.clear();
  }
  const entry = sessionRateMap.get(sessionId);
  if (!entry || now - entry.windowStart > 60000) {
    sessionRateMap.set(sessionId, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > 60;
}

function toObjectIdOrNull(val) {
  if (!val || !mongoose.Types.ObjectId.isValid(String(val))) return null;
  return new mongoose.Types.ObjectId(String(val));
}

function getDateRange({ days, startDate, endDate }) {
  if (days === "custom" && startDate) {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }
  if (days === "all") return { start: null, end: null };
  if (days === "today") {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return { start, end: null };
  }
  const num = Number(days) === 7 ? 7 : 30;
  const start = new Date();
  start.setDate(start.getDate() - num);
  return { start, end: null };
}

async function trackEvent(shopDomain, payload = {}, userAgent = "") {
  if (/bot|crawl|spider|slurp|facebookexternalhit|mediapartners/i.test(userAgent)) {
    return null;
  }
  const sessionId = String(payload.session_id || payload.sessionId || "").trim().slice(0, 120);
  const eventType = String(payload.event_name || payload.eventType || "").trim();

  if (!sessionId || !ALLOWED_EVENTS.has(eventType)) {
    return null;
  }
  if (isRateLimited(sessionId)) {
    return null;
  }

  const productIds = Array.isArray(payload.productIds)
    ? payload.productIds.map((id) => String(id).trim()).filter(Boolean).slice(0, 20)
    : [];

  const doc = await AnalyticsEvent.create({
    shopDomain,
    sessionId,
    eventType,
    occurredAt: payload.occurred_at ? new Date(payload.occurred_at) : new Date(),
    quizId: toObjectIdOrNull(payload.quizId),
    landingPageId: toObjectIdOrNull(payload.landingPageId),
    landingPageSlug: String(payload.landingPageSlug || "").trim().toLowerCase().slice(0, 120),
    productId: payload.productId ? String(payload.productId).trim().slice(0, 80) : (productIds[0] || null),
    productIds,
    preferences: payload.preferences && typeof payload.preferences === "object" ? payload.preferences : {},
    questionId: String(payload.questionId || "").trim().slice(0, 80),
    answerValue: payload.answerValue !== undefined && payload.answerValue !== null ? String(payload.answerValue).trim().slice(0, 120) : null,
    utmSource: String(payload.utmSource || "").trim().slice(0, 80),
    utmMedium: String(payload.utmMedium || "").trim().slice(0, 80),
    utmCampaign: String(payload.utmCampaign || "").trim().slice(0, 120),
    metadata: payload.metadata && typeof payload.metadata === "object" ? payload.metadata : {},
    orderId: null,
    revenue: 0,
  });

  return doc;
}

async function recordOrderAttribution(
  shopDomain,
  { sessionId, quizId, landingPageId, orderId, revenue, currency = "INR", paidAt = null, lineItemProductIds = [] }
) {
  const cleanOrderId = String(orderId || "").trim();
  const cleanSessionId = String(sessionId || "").trim();
  if (!cleanOrderId || !cleanSessionId) return null;

  let resolvedQuizId = toObjectIdOrNull(quizId);
  let resolvedLpId = toObjectIdOrNull(landingPageId);
  let utmSource = "";
  let utmMedium = "";
  let utmCampaign = "";

  if (!resolvedQuizId || !resolvedLpId) {
    const prior = await AnalyticsEvent.findOne({
      shopDomain,
      sessionId: cleanSessionId,
    })
      .sort({ createdAt: -1 })
      .lean();
    if (prior) {
      resolvedQuizId = resolvedQuizId || prior.quizId || null;
      resolvedLpId = resolvedLpId || prior.landingPageId || null;
      utmSource = prior.utmSource || "";
      utmMedium = prior.utmMedium || "";
      utmCampaign = prior.utmCampaign || "";
    }
  }

  const cleanRevenue = Math.max(0, Number(revenue) || 0);
  const updateDoc = {
    $setOnInsert: {
      shopDomain,
      orderId: cleanOrderId,
      sessionId: cleanSessionId,
      quizId: resolvedQuizId,
      landingPageId: resolvedLpId,
      revenue: cleanRevenue,
      currency: String(currency || "INR"),
      lineItemProductIds: Array.isArray(lineItemProductIds) ? lineItemProductIds : [],
    },
  };
  if (paidAt) {
    updateDoc.$set = { paidAt: new Date(paidAt) };
  }

  await OrderAttribution.findOneAndUpdate(
    { shopDomain, orderId: cleanOrderId },
    updateDoc,
    { upsert: true, new: true }
  );

  try {
    const created = await AnalyticsEvent.create({
      shopDomain,
      sessionId: cleanSessionId,
      eventType: "order_placed",
      occurredAt: paidAt ? new Date(paidAt) : new Date(),
      quizId: resolvedQuizId,
      landingPageId: resolvedLpId,
      productIds: Array.isArray(lineItemProductIds) ? lineItemProductIds : [],
      utmSource,
      utmMedium,
      utmCampaign,
      orderId: cleanOrderId,
      revenue: cleanRevenue,
      orderStatus: "paid",
    });
    return created;
  } catch (err) {
    if (err && err.code === 11000) {
      return { orderId: cleanOrderId, updated: true };
    }
    throw err;
  }
}

async function markOrderCancelledOrRefunded(shopDomain, orderId, status) {
  const cleanOrderId = String(orderId || "").trim();
  if (!cleanOrderId) return false;
  const updated = await AnalyticsEvent.findOneAndUpdate(
    { shopDomain, orderId: cleanOrderId, eventType: "order_attributed" },
    { $set: { orderStatus: status === "cancelled" ? "cancelled" : "refunded", revenue: 0 } },
    { new: true }
  ).lean();
  return Boolean(updated);
}

async function getSummary(shopDomain, { days = "30", startDate, endDate } = {}) {
  const { start, end } = getDateRange({ days, startDate, endDate });
  const filter = { shopDomain };
  if (start || end) {
    filter.createdAt = {};
    if (start) filter.createdAt.$gte = start;
    if (end) filter.createdAt.$lte = end;
  }

  const events = await AnalyticsEvent.find(filter).sort({ createdAt: -1 }).lean();

  const starts = new Set();
  const completions = new Set();
  const q1Sessions = new Set();
  const q2Sessions = new Set();
  const atcSessions = new Set();
  let addToCartCount = 0;

  const productRecCounts = new Map();
  const tagCounts = new Map();
  const occasionCounts = new Map();
  const budgetCounts = new Map();

  let attributedOrders = 0;
  let attributedRevenue = 0;

  const lpStats = new Map();
  const ensureLp = (lpId) => {
    const key = String(lpId);
    if (!lpStats.has(key)) {
      lpStats.set(key, { orders: 0, revenue: 0, completions: 0 });
    }
    return lpStats.get(key);
  };

  const purchasedSessions = new Set();
  const seenOrderIds = new Set();
  const clickedCounts = new Map();

  for (const ev of events) {
    if (ev.eventType === "quiz_start" || ev.eventType === "quiz_started") {
      starts.add(ev.sessionId);
    } else if (ev.eventType === "question_answered") {
      if (!q1Sessions.has(ev.sessionId)) q1Sessions.add(ev.sessionId);
      else q2Sessions.add(ev.sessionId);
    } else if (ev.eventType === "quiz_complete" || ev.eventType === "quiz_completed") {
      completions.add(ev.sessionId);
      if (ev.landingPageId) ensureLp(ev.landingPageId).completions += 1;

      for (const pid of ev.productIds || []) {
        productRecCounts.set(pid, (productRecCounts.get(pid) || 0) + 1);
      }

      const prefs = ev.preferences || {};
      for (const t of prefs.tags || []) {
        const key = String(t).trim();
        if (key) tagCounts.set(key, (tagCounts.get(key) || 0) + 1);
      }
      for (const o of prefs.occasions || []) {
        const raw = String(o).trim();
        if (raw) {
          const cap = raw.charAt(0).toUpperCase() + raw.slice(1);
          occasionCounts.set(cap, (occasionCounts.get(cap) || 0) + 1);
        }
      }
      if ((prefs.minPrice !== null && prefs.minPrice !== undefined) || (prefs.maxPrice !== null && prefs.maxPrice !== undefined)) {
        const maxP = Number(prefs.maxPrice ?? prefs.minPrice ?? 0);
        const bucket = maxP <= 25 ? "0-25" : maxP <= 50 ? "25-50" : "50+";
        budgetCounts.set(bucket, (budgetCounts.get(bucket) || 0) + 1);
      }
    } else if (ev.eventType === "product_clicked") {
      const pid = ev.productId || (ev.productIds && ev.productIds[0]);
      if (pid) clickedCounts.set(String(pid), (clickedCounts.get(String(pid)) || 0) + 1);
    } else if (ev.eventType === "add_to_cart" || ev.eventType === "bundle_add_to_cart") {
      addToCartCount += 1;
      atcSessions.add(ev.sessionId);
    } else if ((ev.eventType === "order_attributed" || ev.eventType === "order_placed") && ev.orderStatus !== "cancelled") {
      if (ev.orderId && seenOrderIds.has(ev.orderId)) continue;
      if (ev.orderId) seenOrderIds.add(ev.orderId);
      purchasedSessions.add(ev.sessionId);
      attributedOrders += 1;
      attributedRevenue += Number(ev.revenue) || 0;
      if (ev.landingPageId) {
        const s = ensureLp(ev.landingPageId);
        s.orders += 1;
        s.revenue += Number(ev.revenue) || 0;
      }
    }
  }

  // Item 1: Every funnel step = unique sessions that reached that step OR any later step
  const fPurchasedSet = new Set(purchasedSessions);
  const fAtcSet = new Set([...atcSessions, ...fPurchasedSet]);
  const fCompletedSet = new Set([...completions, ...fAtcSet]);
  const fQ2Set = new Set([...q2Sessions, ...fCompletedSet]);
  const fQ1Set = new Set([...q1Sessions, ...fQ2Set]);
  const fStartedSet = new Set([...starts, ...fQ1Set]);

  const quizStarts = fStartedSet.size;
  const quizCompletions = fCompletedSet.size;
  const completionRate = quizStarts > 0 ? Math.min(100, Math.round((quizCompletions / quizStarts) * 100)) : 0;
  const conversionRate =
    quizStarts > 0 ? Math.min(100, Math.round((attributedOrders / quizStarts) * 100)) : 0;

  const topProductIds = Array.from(productRecCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([id]) => id);

  const validObjIds = topProductIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
  const productDocs = validObjIds.length
    ? await Product.find({ shopDomain, _id: { $in: validObjIds } })
        .select("title price currency")
        .lean()
    : [];
  const productMap = new Map(productDocs.map((p) => [String(p._id), p]));

  const topProducts = topProductIds.map((id) => {
    const doc = productMap.get(id);
    return {
      productId: id,
      title: doc?.title || "Product",
      price: doc?.price ?? 0,
      currency: doc?.currency || "USD",
      recommendations: productRecCounts.get(id) || 0,
      clicks: clickedCounts.get(id) || 0,
      bought: 0,
    };
  });

  const toTopList = (map, category) =>
    Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([value, count]) => ({ category, value, count }));

  const topPreferences = [
    ...toTopList(tagCounts, "Tag"),
    ...toTopList(occasionCounts, "Occasion"),
    ...toTopList(budgetCounts, "Budget"),
  ]
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const [campaignPerformance, shopProduct, qDropAgg, quizRevAgg] = await Promise.all([
    getLandingPagePerformance(shopDomain),
    Product.findOne({ shopDomain, currency: { $ne: "" } }).select("currency").lean(),
    AnalyticsEvent.aggregate([
      { $match: { ...filter, eventType: "question_answered", questionId: { $ne: "" } } },
      { $group: { _id: { quizId: "$quizId", questionId: "$questionId" }, sessions: { $addToSet: "$sessionId" } } },
      { $project: { quizId: "$_id.quizId", questionId: "$_id.questionId", reached: { $size: "$sessions" } } },
      { $sort: { quizId: 1, reached: -1 } },
    ]),
    OrderAttribution.aggregate([
      { $match: { shopDomain, quizId: { $ne: null } } },
      { $group: { _id: "$quizId", orders: { $sum: 1 }, revenue: { $sum: "$revenue" } } },
    ]),
  ]);

  const currency = shopProduct?.currency || "USD";

  const quizIds = Array.from(new Set([
    ...quizRevAgg.map((q) => String(q._id)),
    ...qDropAgg.map((q) => String(q.quizId)).filter(Boolean),
  ])).filter((id) => mongoose.Types.ObjectId.isValid(id));
  const quizDocs = quizIds.length ? await Quiz.find({ _id: { $in: quizIds } }).select("title questions").lean() : [];
  const quizMap = new Map(quizDocs.map((q) => [String(q._id), q]));

  const questionDropOff = qDropAgg.map((row, idx) => {
    const qDoc = quizMap.get(String(row.quizId));
    const qObj = (qDoc?.questions || []).find((q) => q.id === row.questionId);
    const prev = idx > 0 && String(qDropAgg[idx - 1].quizId) === String(row.quizId) ? qDropAgg[idx - 1].reached : row.reached;
    const dropOffRate = prev > 0 ? Math.max(0, Math.round(((prev - row.reached) / prev) * 100)) : 0;
    return {
      quizId: row.quizId ? String(row.quizId) : "",
      quizTitle: qDoc?.title || "Quiz",
      questionId: row.questionId,
      questionText: qObj?.text || row.questionId,
      reached: row.reached,
      dropOffRate,
    };
  });

  const revenueByQuiz = quizRevAgg.map((q) => ({
    _id: String(q._id),
    title: quizMap.get(String(q._id))?.title || "Quiz",
    orders: q.orders || 0,
    revenue: Math.round((q.revenue || 0) * 100) / 100,
  }));

  const directOrders = Math.max(0, attributedOrders - campaignPerformance.reduce((s, c) => s + (c.orders || 0), 0));
  const directRevenue = Math.max(0, Math.round((attributedRevenue - campaignPerformance.reduce((s, c) => s + (c.revenue || 0), 0)) * 100) / 100);
  const revenueByCampaign = directOrders > 0
    ? [...campaignPerformance, { _id: "direct", title: "Direct / No campaign", orders: directOrders, revenue: directRevenue }]
    : campaignPerformance;

  return {
    isDev: process.env.NODE_ENV !== "production",
    currency,
    kpis: {
      quizStarts,
      quizCompletions,
      completionRate,
      addToCarts: fAtcSet.size,
      attributedOrders,
      attributedRevenue: Math.round(attributedRevenue * 100) / 100,
      conversionRate,
    },
    funnel: {
      started: fStartedSet.size,
      q1: fQ1Set.size,
      q2: fQ2Set.size,
      completed: fCompletedSet.size,
      addToCart: fAtcSet.size,
      purchased: fPurchasedSet.size,
    },
    questionDropOff,
    revenueByCampaign,
    revenueByQuiz,
    revenueByProduct: topProducts,
    topProducts,
    topPreferences,
    campaignPerformance,
  };
}

async function exportCsv(shopDomain, { days = "30" } = {}) {
  const since = getSinceDate(days);
  const filter = { shopDomain };
  if (since) filter.createdAt = { $gte: since };
  const events = await AnalyticsEvent.find(filter).sort({ createdAt: -1 }).limit(5000).lean();

  const header = [
    "createdAt",
    "eventType",
    "sessionId",
    "quizId",
    "landingPageId",
    "utmSource",
    "utmMedium",
    "utmCampaign",
    "orderId",
    "revenue",
    "orderStatus",
  ].join(",");

  const escCsv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = events.map((e) =>
    [
      e.createdAt ? new Date(e.createdAt).toISOString() : "",
      e.eventType,
      e.sessionId,
      e.quizId || "",
      e.landingPageId || "",
      e.utmSource || "",
      e.utmMedium || "",
      e.utmCampaign || "",
      e.orderId || "",
      e.revenue || 0,
      e.orderStatus || "",
    ]
      .map(escCsv)
      .join(",")
  );

  return [header, ...rows].join("\n");
}

async function getLandingPagePerformance(shopDomain) {
  const [pages, eventStats, orderStats] = await Promise.all([
    LandingPage.find({ shopDomain })
      .populate("quizId", "title type isActive")
      .sort({ updatedAt: -1 })
      .lean(),
    AnalyticsEvent.aggregate([
      {
        $match: {
          shopDomain,
          landingPageId: { $ne: null },
          eventType: { $in: ["page_view", "quiz_completed", "quiz_complete"] },
        },
      },
      {
        $group: {
          _id: { landingPageId: "$landingPageId", eventType: "$eventType" },
          sessions: { $addToSet: "$sessionId" },
        },
      },
      {
        $project: {
          landingPageId: "$_id.landingPageId",
          eventType: "$_id.eventType",
          uniqueCount: { $size: "$sessions" },
        },
      },
    ]),
    OrderAttribution.aggregate([
      { $match: { shopDomain, landingPageId: { $ne: null } } },
      {
        $group: {
          _id: "$landingPageId",
          orders: { $addToSet: "$orderId" },
          revenue: { $sum: "$revenue" },
        },
      },
      {
        $project: {
          orders: { $size: "$orders" },
          revenue: 1,
        },
      },
    ]),
  ]);

  const evMap = new Map();
  for (const row of eventStats) {
    const id = String(row.landingPageId);
    if (!evMap.has(id)) evMap.set(id, { uniqueViews: 0, quizCompletions: 0 });
    const entry = evMap.get(id);
    if (row.eventType === "page_view") entry.uniqueViews += row.uniqueCount;
    else entry.quizCompletions += row.uniqueCount;
  }

  const ordMap = new Map();
  for (const row of orderStats) {
    ordMap.set(String(row._id), {
      orders: row.orders || 0,
      revenue: Math.round((row.revenue || 0) * 100) / 100,
    });
  }

  return pages.map((page) => {
    const id = String(page._id);
    const ev = evMap.get(id) || { uniqueViews: 0, quizCompletions: 0 };
    const ord = ordMap.get(id) || { orders: 0, revenue: 0 };
    const denom = ev.uniqueViews > 0 ? ev.uniqueViews : Number(page.views || 0);
    const conversionRate = denom > 0 ? Math.min(100, Math.round((ord.orders / denom) * 1000) / 10) : 0;
    return {
      ...page,
      uniqueViews: ev.uniqueViews,
      completions: ev.quizCompletions,
      quizCompletions: ev.quizCompletions,
      orders: ord.orders,
      revenue: ord.revenue,
      conversionRate,
    };
  });
}

async function seedDemoEvents(shopDomain) {
  const [lp, quiz] = await Promise.all([
    LandingPage.findOne({ shopDomain }).lean(),
    Quiz.findOne({ shopDomain }).lean(),
  ]);
  const quizId = quiz?._id || null;
  const lpId = lp?._id || null;
  const lpSlug = lp?.slug || "demo-campaign";
  const now = Date.now();
  const docs = [];

  for (let i = 1; i <= 20; i++) {
    const sid = `demo_sid_${i}`;
    const ts = new Date(now - i * 3600 * 1000);
    docs.push({ shopDomain, sessionId: sid, eventType: "page_view", occurredAt: ts, createdAt: ts, landingPageId: lpId, landingPageSlug: lpSlug, quizId, utmSource: "facebook", utmMedium: "paid", utmCampaign: lpSlug });
    if (i <= 16) {
      docs.push({ shopDomain, sessionId: sid, eventType: "quiz_started", occurredAt: ts, createdAt: ts, landingPageId: lpId, landingPageSlug: lpSlug, quizId, utmSource: "facebook" });
    }
    if (i <= 12) {
      docs.push({ shopDomain, sessionId: sid, eventType: "quiz_completed", occurredAt: ts, createdAt: ts, landingPageId: lpId, landingPageSlug: lpSlug, quizId, utmSource: "facebook" });
    }
    if (i <= 6) {
      docs.push({ shopDomain, sessionId: sid, eventType: "add_to_cart", occurredAt: ts, createdAt: ts, landingPageId: lpId, landingPageSlug: lpSlug, quizId, utmSource: "facebook" });
    }
    if (i <= 3) {
      docs.push({ shopDomain, sessionId: sid, eventType: "order_placed", occurredAt: ts, createdAt: ts, landingPageId: lpId, landingPageSlug: lpSlug, quizId, utmSource: "facebook", orderId: `demo_ord_${i}_${now}`, revenue: 1499 + i * 200, orderStatus: "paid" });
    }
  }

  await AnalyticsEvent.insertMany(docs);
  return { inserted: docs.length };
}

async function clearDemoEvents(shopDomain) {
  const res = await AnalyticsEvent.deleteMany({ shopDomain, sessionId: /^demo_sid_/ });
  return { deleted: res.deletedCount || 0 };
}

module.exports = {
  trackEvent,
  recordOrderAttribution,
  markOrderCancelledOrRefunded,
  getSummary,
  getLandingPagePerformance,
  exportCsv,
  seedDemoEvents,
  clearDemoEvents,
};
