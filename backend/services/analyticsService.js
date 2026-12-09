const mongoose = require("mongoose");
const AnalyticsEvent = require("../models/AnalyticsEvent");
const Product = require("../models/Product");
const LandingPage = require("../models/LandingPage");

const ALLOWED_EVENTS = new Set([
  "page_view",
  "quiz_start",
  "question_answered",
  "quiz_complete",
  "product_clicked",
  "add_to_cart",
  "bundle_add_to_cart",
  "order_attributed",
]);

function toObjectIdOrNull(val) {
  if (!val || !mongoose.Types.ObjectId.isValid(String(val))) return null;
  return new mongoose.Types.ObjectId(String(val));
}

function getSinceDate(days) {
  if (days === "all") return null;
  const num = Number(days) === 7 ? 7 : 30;
  const d = new Date();
  d.setDate(d.getDate() - num);
  return d;
}

async function trackEvent(shopDomain, payload = {}) {
  const sessionId = String(payload.sessionId || "").trim().slice(0, 120);
  const eventType = String(payload.eventType || "").trim();

  if (!sessionId || !ALLOWED_EVENTS.has(eventType)) {
    const err = new Error("Valid sessionId and eventType are required");
    err.status = 400;
    throw err;
  }

  const productIds = Array.isArray(payload.productIds)
    ? payload.productIds.map((id) => String(id).trim()).filter(Boolean).slice(0, 20)
    : [];

  const doc = await AnalyticsEvent.create({
    shopDomain,
    sessionId,
    eventType,
    quizId: toObjectIdOrNull(payload.quizId),
    landingPageId: toObjectIdOrNull(payload.landingPageId),
    productIds,
    preferences: payload.preferences && typeof payload.preferences === "object" ? payload.preferences : {},
    questionId: String(payload.questionId || "").trim().slice(0, 80),
    utmSource: String(payload.utmSource || "").trim().slice(0, 80),
    utmMedium: String(payload.utmMedium || "").trim().slice(0, 80),
    utmCampaign: String(payload.utmCampaign || "").trim().slice(0, 120),
    orderId: null,
    revenue: 0,
  });

  return doc;
}

async function recordOrderAttribution(
  shopDomain,
  { sessionId, quizId, landingPageId, orderId, revenue }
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

  try {
    const created = await AnalyticsEvent.create({
      shopDomain,
      sessionId: cleanSessionId,
      eventType: "order_attributed",
      quizId: resolvedQuizId,
      landingPageId: resolvedLpId,
      utmSource,
      utmMedium,
      utmCampaign,
      orderId: cleanOrderId,
      revenue: Math.max(0, Number(revenue) || 0),
      orderStatus: "paid",
    });
    return created;
  } catch (err) {
    if (err && err.code === 11000) {
      return null;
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

async function getSummary(shopDomain, { days = "30" } = {}) {
  const since = getSinceDate(days);
  const filter = { shopDomain };
  if (since) filter.createdAt = { $gte: since };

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

  for (const ev of events) {
    if (ev.eventType === "quiz_start") {
      starts.add(ev.sessionId);
    } else if (ev.eventType === "question_answered") {
      if (!q1Sessions.has(ev.sessionId)) q1Sessions.add(ev.sessionId);
      else q2Sessions.add(ev.sessionId);
    } else if (ev.eventType === "quiz_complete") {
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
        const key = String(o).trim();
        if (key) occasionCounts.set(key, (occasionCounts.get(key) || 0) + 1);
      }
      if (prefs.minPrice !== null && prefs.minPrice !== undefined || prefs.maxPrice !== null && prefs.maxPrice !== undefined) {
        const label = `${prefs.minPrice ?? 0} - ${prefs.maxPrice ?? "Any"}`;
        budgetCounts.set(label, (budgetCounts.get(label) || 0) + 1);
      }
    } else if (ev.eventType === "add_to_cart" || ev.eventType === "bundle_add_to_cart") {
      addToCartCount += 1;
      atcSessions.add(ev.sessionId);
    } else if (ev.eventType === "order_attributed" && ev.orderStatus === "paid") {
      attributedOrders += 1;
      attributedRevenue += Number(ev.revenue) || 0;
      if (ev.landingPageId) {
        const s = ensureLp(ev.landingPageId);
        s.orders += 1;
        s.revenue += Number(ev.revenue) || 0;
      }
    }
  }

  const quizStarts = starts.size;
  const quizCompletions = completions.size;
  const completionRate = quizStarts > 0 ? Math.round((quizCompletions / quizStarts) * 100) : 0;
  const conversionRate =
    quizCompletions > 0 ? Math.round((attributedOrders / quizCompletions) * 100) : 0;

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

  const landingPages = await LandingPage.find({ shopDomain }).sort({ updatedAt: -1 }).lean();
  const campaignPerformance = landingPages.map((lp) => {
    const s = lpStats.get(String(lp._id)) || { orders: 0, revenue: 0, completions: 0 };
    const views = Number(lp.views || 0);
    const done = Math.max(Number(lp.completions || 0), s.completions);
    const orders = s.orders;
    const revenue = Math.round(s.revenue * 100) / 100;
    const convRate = views > 0 ? Math.round((orders / views) * 100) : 0;
    return {
      _id: lp._id,
      title: lp.title,
      campaignSource: lp.campaignSource,
      views,
      completions: done,
      addToCarts: Number(lp.addToCarts || 0),
      orders,
      revenue,
      conversionRate: convRate,
    };
  });

  return {
    kpis: {
      quizStarts,
      quizCompletions,
      completionRate,
      addToCarts: addToCartCount,
      attributedOrders,
      attributedRevenue: Math.round(attributedRevenue * 100) / 100,
      conversionRate,
    },
    funnel: {
      started: quizStarts,
      q1: q1Sessions.size,
      q2: q2Sessions.size,
      completed: quizCompletions,
      addToCart: atcSessions.size,
      purchased: attributedOrders,
    },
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

module.exports = {
  trackEvent,
  recordOrderAttribution,
  markOrderCancelledOrRefunded,
  getSummary,
  exportCsv,
};
