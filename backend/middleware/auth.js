const { normalizeShopDomain } = require("../utils/helpers");

/**
 * Extracts and validates the shop domain from header, query, or body.
 * Keeps local development smooth while ensuring every tenant request is scoped to a shop.
 */
function requireShop(req, res, next) {
  const rawShop =
    req.headers["x-shopify-shop-domain"] ||
    req.query.shop ||
    (req.body && req.body.shop);

  const shop = normalizeShopDomain(rawShop);
  if (!shop) {
    return res.status(400).json({
      ok: false,
      error: "Shop domain is required (x-shopify-shop-domain header, ?shop=, or body.shop).",
    });
  }

  req.shopDomain = shop;
  return next();
}

module.exports = { requireShop };
