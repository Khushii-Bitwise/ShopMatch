/**
 * Normalize a Shopify shop domain to lowercase trimmed string.
 */
function normalizeShopDomain(shop) {
  if (!shop || typeof shop !== "string") return "";
  return shop.trim().toLowerCase();
}

/**
 * Wrap async Express route handlers so errors flow to errorHandler middleware.
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = {
  normalizeShopDomain,
  asyncHandler,
};
