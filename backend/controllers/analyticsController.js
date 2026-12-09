const analyticsService = require("../services/analyticsService");
const { asyncHandler } = require("../utils/helpers");

const trackEvent = asyncHandler(async (req, res) => {
  const event = await analyticsService.trackEvent(req.shopDomain, req.body);
  res.status(201).json({ ok: true, id: event._id });
});

const getSummary = asyncHandler(async (req, res) => {
  const summary = await analyticsService.getSummary(req.shopDomain, {
    days: req.query.days || "30",
  });
  res.json({ ok: true, ...summary });
});

const exportCsv = asyncHandler(async (req, res) => {
  const csv = await analyticsService.exportCsv(req.shopDomain, {
    days: req.query.days || "30",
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

module.exports = {
  trackEvent,
  getSummary,
  exportCsv,
  attributeOrder,
  cancelOrRefundOrder,
};
