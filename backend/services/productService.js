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

async function updateProductMetadata(shopDomain, productId, payload) {
  const allowed = {};
  if (payload.attributes !== undefined) allowed.attributes = payload.attributes;
  if (payload.compatibleWith !== undefined) allowed.compatibleWith = payload.compatibleWith;
  if (payload.occasions !== undefined) allowed.occasions = payload.occasions;
  if (payload.tags !== undefined) allowed.tags = payload.tags;

  return Product.findOneAndUpdate(
    { _id: productId, shopDomain },
    { $set: allowed },
    { new: true }
  ).lean();
}

module.exports = {
  listProducts,
  syncProducts,
  updateProductMetadata,
};
