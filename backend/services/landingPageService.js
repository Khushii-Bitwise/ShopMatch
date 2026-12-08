const LandingPage = require("../models/LandingPage");
const Quiz = require("../models/Quiz");

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function listLandingPages(shopDomain) {
  const pages = await LandingPage.find({ shopDomain })
    .populate("quizId", "title type isActive")
    .sort({ updatedAt: -1 })
    .lean();
  return pages;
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

async function createLandingPage(shopDomain, payload) {
  const validQuizId = await validateQuizId(shopDomain, payload.quizId);
  const baseSlug = slugify(payload.slug || payload.title) || `campaign-${Date.now()}`;
  const existing = await LandingPage.findOne({ shopDomain, slug: baseSlug }).select("_id").lean();
  const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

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
  if (payload.slug !== undefined) {
    const nextSlug = slugify(payload.slug);
    if (!nextSlug) {
      const err = new Error("Slug cannot be empty");
      err.status = 400;
      throw err;
    }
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
