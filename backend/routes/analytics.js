const express = require("express");
const analyticsController = require("../controllers/analyticsController");
const { requireShop } = require("../middleware/auth");

const router = express.Router();

router.use(requireShop);

router.post("/track", analyticsController.trackEvent);
router.get("/summary", analyticsController.getSummary);
router.get("/export", analyticsController.exportCsv);
router.post("/order-attributed", analyticsController.attributeOrder);
router.post("/order-status", analyticsController.cancelOrRefundOrder);
router.post("/seed-demo", analyticsController.seedDemo);
router.post("/clear-demo", analyticsController.clearDemo);

module.exports = router;
