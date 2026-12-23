const analyticsService = require("../services/analyticsService");
const { asyncHandler } = require("../utils/helpers");

const trackEvent = asyncHandler(async (req, res) => {
  const ua = req.headers["user-agent"] || "";
  const event = await analyticsService.trackEvent(req.shopDomain, req.body, ua);
  res.status(204).end();
});

const getSummary = asyncHandler(async (req, res) => {
  const summary = await analyticsService.getSummary(req.shopDomain, {
    days: req.query.days || "30",
    startDate: req.query.startDate,
    endDate: req.query.endDate,
  });
  res.json({ ok: true, ...summary });
});

const exportCsv = asyncHandler(async (req, res) => {
  const csv = await analyticsService.exportCsv(req.shopDomain, {
    days: req.query.days || "30",
    startDate: req.query.startDate,
    endDate: req.query.endDate,
  });
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="shopmatch-analytics.csv"');
  res.send(csv);
});

const attributeOrder = asyncHandler(async (req, res) => {
  const created = await analyticsService.recordOrderAttribution(req.shopDomain, req.body || {});
  res.json({ ok: true, attributed: Boolean(created) });
});

const cancelOrRefundOrder = asyncHandler(async (req, res) => {
  const { orderId, status } = req.body || {};
  const updated = await analyticsService.markOrderCancelledOrRefunded(
    req.shopDomain,
    orderId,
    status
  );
  res.json({ ok: true, updated });
});

const seedDemo = asyncHandler(async (req, res) => {
  if (process.env.NODE_ENV === "production") {
    return res.status(403).json({ ok: false, error: "Forbidden in production" });
  }
  const result = await analyticsService.seedDemoEvents(req.shopDomain);
  return res.json({ ok: true, ...result });
});

const clearDemo = asyncHandler(async (req, res) => {
  if (process.env.NODE_ENV === "production") {
    return res.status(403).json({ ok: false, error: "Forbidden in production" });
  }
  const result = await analyticsService.clearDemoEvents(req.shopDomain);
  return res.json({ ok: true, ...result });
});

module.exports = {
  trackEvent,
  getSummary,
  exportCsv,
  attributeOrder,
  cancelOrRefundOrder,
  seedDemo,
  clearDemo,
};
