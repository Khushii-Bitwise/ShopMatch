const landingPageService = require("../services/landingPageService");
const { asyncHandler } = require("../utils/helpers");

const getLandingPages = asyncHandler(async (req, res) => {
  const landingPages = await landingPageService.listLandingPages(req.shopDomain);
  res.json({ ok: true, count: landingPages.length, landingPages });
});

const getLandingPage = asyncHandler(async (req, res) => {
  const landingPage = await landingPageService.getLandingPageById(req.shopDomain, req.params.id);
  if (!landingPage) {
    return res.status(404).json({ ok: false, error: "Landing page not found" });
  }
  return res.json({ ok: true, landingPage });
});

const getLandingPageBySlug = asyncHandler(async (req, res) => {
  const landingPage = await landingPageService.getLandingPageBySlug(req.shopDomain, req.params.slug);
  if (!landingPage) {
    return res.status(404).json({ ok: false, error: "Landing page not found or inactive" });
  }
  return res.json({ ok: true, landingPage });
});

const createLandingPage = asyncHandler(async (req, res) => {
  const landingPage = await landingPageService.createLandingPage(req.shopDomain, req.body);
  res.status(201).json({ ok: true, landingPage });
});

const updateLandingPage = asyncHandler(async (req, res) => {
  const landingPage = await landingPageService.updateLandingPage(
    req.shopDomain,
    req.params.id,
    req.body
  );
  if (!landingPage) {
    return res.status(404).json({ ok: false, error: "Landing page not found" });
  }
  return res.json({ ok: true, landingPage });
});

const deleteLandingPage = asyncHandler(async (req, res) => {
  const deleted = await landingPageService.deleteLandingPage(req.shopDomain, req.params.id);
  if (!deleted) {
    return res.status(404).json({ ok: false, error: "Landing page not found" });
  }
  return res.json({ ok: true, deletedId: req.params.id });
});

const trackEvent = asyncHandler(async (req, res) => {
  const { landingPageId, eventType } = req.body || {};
  if (!landingPageId) {
    return res.status(400).json({ ok: false, error: "landingPageId is required" });
  }
  await landingPageService.trackLandingPageEvent(req.shopDomain, landingPageId, eventType);
  return res.json({ ok: true });
});

module.exports = {
  getLandingPages,
  getLandingPage,
  getLandingPageBySlug,
  createLandingPage,
  updateLandingPage,
  deleteLandingPage,
  trackEvent,
};
