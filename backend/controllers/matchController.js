const matchService = require("../services/matchService");
const { asyncHandler } = require("../utils/helpers");

const matchProducts = asyncHandler(async (req, res) => {
  const result = await matchService.findMatches(req.shopDomain, req.body);
  res.json({ ok: true, ...result });
});

module.exports = {
  matchProducts,
};
