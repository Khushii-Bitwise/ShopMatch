const LandingPage = require("../models/LandingPage");
const Quiz = require("../models/Quiz");
const AnalyticsEvent = require("../models/AnalyticsEvent");
const OrderAttribution = require("../models/OrderAttribution");

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function listLandingPages(shopDomain) {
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
          orders: { $sum: 1 },
          revenue: { $sum: "$revenue" },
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
    const conversionRate = denom > 0 ? Math.round((ord.orders / denom) * 1000) / 10 : 0;
    return {
      ...page,
      uniqueViews: ev.uniqueViews,
      quizCompletions: ev.quizCompletions,
      orders: ord.orders,
      revenue: ord.revenue,
      conversionRate,
    };
  });
}

async function getLandingPageById(shopDomain, id) {
  return LandingPage.findOne({ _id: id, shopDomain })
    .populate("quizId", "title type isActive questions")
    .lean();
}

async function getLandingPageBySlug(shopDomain, slug) {
  const cleanSlug = slugify(slug);
  if (!cleanSlug) return null;
  const page = await LandingPage.findOneAndUpdate(
    { shopDomain, slug: cleanSlug, isActive: true },
    { $inc: { views: 1 } },
    { new: true }
  )
    .populate("quizId")
    .lean();

  if (!page || !page.quizId || !page.quizId.isActive) return null;
  return page;
}

async function validateQuizId(shopDomain, quizId) {
  const quiz = await Quiz.findOne({ _id: quizId, shopDomain }).select("_id").lean();
  if (!quiz) {
    const err = new Error("Selected quiz was not found");
    err.status = 400;
    throw err;
  }
  return quiz._id;
}

function isValidHeroImageUrl(url) {
  const val = String(url || "").trim();
  if (!val) return true;
  if (!/^https:\/\//i.test(val)) return false;
  try {
    const parsed = new URL(val);
    if (parsed.hostname.toLowerCase().includes("cdn.shopify.com")) return true;
    return /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

function validateSlug(slug) {
  const clean = slugify(slug);
  if (!clean || clean.length < 3 || !/^[a-z0-9-]+$/.test(clean)) {
    const err = new Error("Slug must be at least 3 characters and contain only lowercase letters, numbers, and hyphens");
    err.status = 400;
    throw err;
  }
  return clean;
}

async function createLandingPage(shopDomain, payload) {
  const validQuizId = await validateQuizId(shopDomain, payload.quizId);
  if (!isValidHeroImageUrl(payload.heroImageUrl)) {
    const err = new Error("Hero image URL must start with https:// and be a .jpg, .jpeg, .png, .webp, .gif, or cdn.shopify.com URL");
    err.status = 400;
    throw err;
  }
  const baseSlug = validateSlug(payload.slug || payload.title);
  const existing = await LandingPage.findOne({ shopDomain, slug: baseSlug }).select("_id").lean();
  if (existing) {
    const err = new Error(`Slug "${baseSlug}" is already in use`);
    err.status = 409;
    throw err;
  }
  const finalSlug = baseSlug;

  const created = await LandingPage.create({
    shopDomain,
    title: String(payload.title || "").trim(),
    slug: finalSlug,
    campaignSource: payload.campaignSource || "facebook",
    headline: String(payload.headline || payload.title || "").trim(),
    subheadline: String(payload.subheadline || "").trim(),
    ctaLabel: String(payload.ctaLabel || "Find My Match").trim(),
    heroImageUrl: String(payload.heroImageUrl || "").trim(),
    offerText: String(payload.offerText || "").trim(),
    trustText:
      payload.trustText !== undefined
        ? String(payload.trustText).trim()
        : "Verified Reviews • Easy 7-Day Returns • Fast Checkout",
    quizId: validQuizId,
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
  });

  return getLandingPageById(shopDomain, created._id);
}

async function updateLandingPage(shopDomain, id, payload) {
  const updates = {};
  if (payload.title !== undefined) updates.title = String(payload.title).trim();
  if (payload.heroImageUrl !== undefined) {
    if (!isValidHeroImageUrl(payload.heroImageUrl)) {
      const err = new Error("Hero image URL must start with https:// and be a .jpg, .jpeg, .png, .webp, .gif, or cdn.shopify.com URL");
      err.status = 400;
      throw err;
    }
    updates.heroImageUrl = String(payload.heroImageUrl).trim();
  }
  if (payload.slug !== undefined) {
    const nextSlug = validateSlug(payload.slug);
    const conflict = await LandingPage.findOne({
      shopDomain,
      slug: nextSlug,
      _id: { $ne: id },
    })
      .select("_id")
      .lean();
    if (conflict) {
      const err = new Error(`Slug "${nextSlug}" is already in use`);
      err.status = 409;
      throw err;
    }
    updates.slug = nextSlug;
  }
  if (payload.campaignSource !== undefined) updates.campaignSource = payload.campaignSource;
  if (payload.headline !== undefined) updates.headline = String(payload.headline).trim();
  if (payload.subheadline !== undefined) updates.subheadline = String(payload.subheadline).trim();
  if (payload.ctaLabel !== undefined) updates.ctaLabel = String(payload.ctaLabel).trim();
  if (payload.heroImageUrl !== undefined) updates.heroImageUrl = String(payload.heroImageUrl).trim();
  if (payload.offerText !== undefined) updates.offerText = String(payload.offerText).trim();
  if (payload.trustText !== undefined) updates.trustText = String(payload.trustText).trim();
  if (payload.quizId !== undefined) updates.quizId = await validateQuizId(shopDomain, payload.quizId);
  if (payload.isActive !== undefined) updates.isActive = Boolean(payload.isActive);

  const updated = await LandingPage.findOneAndUpdate(
    { _id: id, shopDomain },
    { $set: updates },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) return null;
  return getLandingPageById(shopDomain, updated._id);
}

async function deleteLandingPage(shopDomain, id) {
  const deleted = await LandingPage.findOneAndDelete({ _id: id, shopDomain }).lean();
  return Boolean(deleted);
}

async function trackLandingPageEvent(shopDomain, id, eventType) {
  const field = eventType === "add_to_cart" ? "addToCarts" : "completions";
  const updated = await LandingPage.findOneAndUpdate(
    { _id: id, shopDomain },
    { $inc: { [field]: 1 } },
    { new: true }
  ).lean();
  return Boolean(updated);
}

module.exports = {
  listLandingPages,
  getLandingPageById,
  getLandingPageBySlug,
  createLandingPage,
  updateLandingPage,
  deleteLandingPage,
  trackLandingPageEvent,
};
