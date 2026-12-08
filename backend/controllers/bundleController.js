const bundleService = require("../services/bundleService");
const { asyncHandler } = require("../utils/helpers");

const getBundles = asyncHandler(async (req, res) => {
  const activeOnly = req.query.activeOnly === "true";
  const bundles = await bundleService.listBundles(req.shopDomain, { activeOnly });
  res.json({ ok: true, count: bundles.length, bundles });
});

const getBundle = asyncHandler(async (req, res) => {
  const bundle = await bundleService.getBundleById(req.shopDomain, req.params.id);
  if (!bundle) {
    return res.status(404).json({ ok: false, error: "Bundle not found" });
  }
  return res.json({ ok: true, bundle });
});

const createBundle = asyncHandler(async (req, res) => {
  const bundle = await bundleService.createBundle(req.shopDomain, req.body);
  res.status(201).json({ ok: true, bundle });
});

const updateBundle = asyncHandler(async (req, res) => {
  const bundle = await bundleService.updateBundle(req.shopDomain, req.params.id, req.body);
  if (!bundle) {
    return res.status(404).json({ ok: false, error: "Bundle not found" });
  }
  return res.json({ ok: true, bundle });
});

const deleteBundle = asyncHandler(async (req, res) => {
  const deleted = await bundleService.deleteBundle(req.shopDomain, req.params.id);
  if (!deleted) {
    return res.status(404).json({ ok: false, error: "Bundle not found" });
  }
  return res.json({ ok: true, deletedId: req.params.id });
});

module.exports = {
  getBundles,
  getBundle,
  createBundle,
  updateBundle,
  deleteBundle,
};
