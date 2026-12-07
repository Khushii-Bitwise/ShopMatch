const Product = require("../models/Product");
const Shop = require("../models/Shop");

async function listProducts(shopDomain, { page = 1, limit = 25, search = "" } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 25));

  const filter = { shopDomain };
  const trimmedSearch = typeof search === "string" ? search.trim() : "";
  if (trimmedSearch) {
    const regex = new RegExp(trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: regex }, { tags: regex }, { compatibleWith: regex }];
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ updatedAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

async function getProductById(shopDomain, productId) {
  return Product.findOne({ _id: productId, shopDomain }).lean();
}

async function syncProducts(shopDomain, products = []) {
  await Shop.findOneAndUpdate(
    { shopDomain },
    { shopDomain, lastProductSyncAt: new Date() },
    { upsert: true, new: true }
  );

  if (!Array.isArray(products) || products.length === 0) {
    return { syncedCount: 0 };
  }

  const bulkOps = products.map((item) => ({
    updateOne: {
      filter: { shopDomain, shopifyProductId: String(item.shopifyProductId) },
      update: {
        $set: {
          shopDomain,
          shopifyProductId: String(item.shopifyProductId),
          title: item.title,
          handle: item.handle || "",
          description: item.description || "",
          productType: item.productType || "",
          vendor: item.vendor || "",
          tags: Array.isArray(item.tags) ? item.tags : [],
          imageUrl: item.imageUrl || "",
          defaultVariantId: item.defaultVariantId || "",
          price: Number(item.price) || 0,
          currency: item.currency || "USD",
          status: item.status || "active",
        },
      },
      upsert: true,
    },
  }));

  await Product.bulkWrite(bulkOps, { ordered: false });
  return { syncedCount: products.length };
}

function sanitizeMetadataList(items, fieldLabel) {
  if (!Array.isArray(items)) {
    const err = new Error(`${fieldLabel} must be an array.`);
    err.statusCode = 400;
    throw err;
  }

  const seen = new Set();
  const cleaned = [];
  const validPattern = /^[a-zA-Z0-9\s\-_./+]+$/;

  for (const raw of items) {
    const item = String(raw || "").trim();
    if (!item) continue;
    if (item.length > 50) {
      const err = new Error(`${fieldLabel} items must be 50 characters or fewer.`);
      err.statusCode = 400;
      throw err;
    }
    if (!validPattern.test(item)) {
      const err = new Error(`${fieldLabel} contains invalid characters in "${item}".`);
      err.statusCode = 400;
      throw err;
    }
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(item);
    }
  }

  if (cleaned.length > 25) {
    const err = new Error(`${fieldLabel} can have at most 25 items.`);
    err.statusCode = 400;
    throw err;
  }

  return cleaned;
}

async function updateProductMetadata(shopDomain, productId, payload) {
  const allowed = {};
  if (payload.attributes !== undefined) allowed.attributes = payload.attributes;
  if (payload.compatibleWith !== undefined) {
    allowed.compatibleWith = sanitizeMetadataList(payload.compatibleWith, "Compatible With");
  }
  if (payload.occasions !== undefined) {
    allowed.occasions = sanitizeMetadataList(payload.occasions, "Gift Occasions");
  }
  if (payload.tags !== undefined) {
    allowed.tags = sanitizeMetadataList(payload.tags, "Product Tags");
  }

  return Product.findOneAndUpdate(
    { _id: productId, shopDomain },
    { $set: allowed },
    { new: true }
  ).lean();
}

module.exports = {
  listProducts,
  getProductById,
  syncProducts,
  updateProductMetadata,
};
