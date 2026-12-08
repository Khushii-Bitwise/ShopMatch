const Bundle = require("../models/Bundle");
const Product = require("../models/Product");

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function normalizeStringArray(items) {
  if (!Array.isArray(items)) return [];
  return items.map((s) => String(s || "").trim()).filter(Boolean);
}

function calculateBundlePricing(products, discountType = "none", discountValue = 0) {
  const originalPrice = round2(
    (products || []).reduce((sum, p) => sum + (Number(p?.price) || 0), 0)
  );
  const rawDiscount = Math.max(0, Number(discountValue) || 0);
  let savings = 0;

  if (discountType === "percentage") {
    const pct = Math.min(95, rawDiscount);
    savings = round2(originalPrice * (pct / 100));
  } else if (discountType === "fixed") {
    savings = round2(Math.min(originalPrice, rawDiscount));
  }

  const bundlePrice = round2(Math.max(0, originalPrice - savings));
  const currency = products?.[0]?.currency || "USD";

  return { originalPrice, bundlePrice, savings, currency };
}

function enrichBundle(bundleDoc, productMap) {
  const products = (bundleDoc.productIds || [])
    .map((id) => productMap.get(String(id)))
    .filter(Boolean)
    .map((p) => ({
      _id: p._id,
      shopifyProductId: p.shopifyProductId,
      title: p.title,
      price: p.price,
      currency: p.currency,
      imageUrl: p.imageUrl,
      handle: p.handle,
      defaultVariantId: p.defaultVariantId,
      productType: p.productType,
      tags: p.tags || [],
      compatibleWith: p.compatibleWith || [],
      occasions: p.occasions || [],
    }));

  const pricing = calculateBundlePricing(
    products,
    bundleDoc.discountType,
    bundleDoc.discountValue
  );

  return {
    ...bundleDoc,
    products,
    ...pricing,
  };
}

async function hydrateBundles(shopDomain, bundles) {
  if (!bundles.length) return [];
  const allProductIds = Array.from(
    new Set(bundles.flatMap((b) => (b.productIds || []).map((id) => String(id))))
  );
  const products = await Product.find({
    shopDomain,
    _id: { $in: allProductIds },
  }).lean();
  const productMap = new Map(products.map((p) => [String(p._id), p]));
  return bundles.map((b) => enrichBundle(b, productMap));
}

async function listBundles(shopDomain, { activeOnly = false } = {}) {
  const filter = { shopDomain };
  if (activeOnly) {
    filter.isActive = true;
  }
  const bundles = await Bundle.find(filter).sort({ updatedAt: -1 }).lean();
  return hydrateBundles(shopDomain, bundles);
}

async function getBundleById(shopDomain, id) {
  const bundle = await Bundle.findOne({ _id: id, shopDomain }).lean();
  if (!bundle) return null;
  const [hydrated] = await hydrateBundles(shopDomain, [bundle]);
  return hydrated;
}

async function validateProductIds(shopDomain, productIds) {
  const uniqueIds = Array.from(new Set((productIds || []).map((id) => String(id).trim()).filter(Boolean)));
  if (uniqueIds.length < 2) {
    const err = new Error("Select at least 2 products for a bundle");
    err.status = 400;
    throw err;
  }
  const found = await Product.find({ shopDomain, _id: { $in: uniqueIds } })
    .select("_id")
    .lean();
  if (found.length < 2) {
    const err = new Error("At least 2 valid catalog products are required");
    err.status = 400;
    throw err;
  }
  const validSet = new Set(found.map((p) => String(p._id)));
  return uniqueIds.filter((id) => validSet.has(id));
}

async function createBundle(shopDomain, payload) {
  const validIds = await validateProductIds(shopDomain, payload.productIds);
  const created = await Bundle.create({
    shopDomain,
    title: String(payload.title || "").trim(),
    description: String(payload.description || "").trim(),
    productIds: validIds,
    discountType: payload.discountType || "percentage",
    discountValue: Number(payload.discountValue) || 0,
    tags: normalizeStringArray(payload.tags),
    compatibleWith: normalizeStringArray(payload.compatibleWith),
    occasions: normalizeStringArray(payload.occasions),
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
  });
  return getBundleById(shopDomain, created._id);
}

async function updateBundle(shopDomain, id, payload) {
  const updates = {};
  if (payload.title !== undefined) updates.title = String(payload.title).trim();
  if (payload.description !== undefined) updates.description = String(payload.description).trim();
  if (payload.productIds !== undefined) {
    updates.productIds = await validateProductIds(shopDomain, payload.productIds);
  }
  if (payload.discountType !== undefined) updates.discountType = payload.discountType;
  if (payload.discountValue !== undefined) updates.discountValue = Number(payload.discountValue) || 0;
  if (payload.tags !== undefined) updates.tags = normalizeStringArray(payload.tags);
  if (payload.compatibleWith !== undefined) {
    updates.compatibleWith = normalizeStringArray(payload.compatibleWith);
  }
  if (payload.occasions !== undefined) updates.occasions = normalizeStringArray(payload.occasions);
  if (payload.isActive !== undefined) updates.isActive = Boolean(payload.isActive);

  const updated = await Bundle.findOneAndUpdate(
    { _id: id, shopDomain },
    { $set: updates },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) return null;
  const [hydrated] = await hydrateBundles(shopDomain, [updated]);
  return hydrated;
}

async function deleteBundle(shopDomain, id) {
  const deleted = await Bundle.findOneAndDelete({ _id: id, shopDomain }).lean();
  return Boolean(deleted);
}

module.exports = {
  listBundles,
  getBundleById,
  createBundle,
  updateBundle,
  deleteBundle,
  calculateBundlePricing,
};
