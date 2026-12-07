const productService = require("../services/productService");
const { asyncHandler } = require("../utils/helpers");

const getProducts = asyncHandler(async (req, res) => {
  const { page, limit, search } = req.query;
  const result = await productService.listProducts(req.shopDomain, {
    page,
    limit,
    search,
  });

  res.json({
    ok: true,
    count: result.total,
    ...result,
  });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.shopDomain, req.params.id);
  if (!product) {
    return res.status(404).json({ ok: false, error: "Product not found" });
  }
  return res.json({ ok: true, product });
});

const syncProducts = asyncHandler(async (req, res) => {
  const { products } = req.body;
  const result = await productService.syncProducts(req.shopDomain, products);
  res.json({ ok: true, ...result });
});

const updateProductMetadata = asyncHandler(async (req, res) => {
  const updated = await productService.updateProductMetadata(
    req.shopDomain,
    req.params.id,
    req.body
  );

  if (!updated) {
    return res.status(404).json({ ok: false, error: "Product not found" });
  }

  return res.json({ ok: true, product: updated });
});

module.exports = {
  getProducts,
  getProduct,
  syncProducts,
  updateProductMetadata,
};
