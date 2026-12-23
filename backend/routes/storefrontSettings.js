const express = require("express");
const controller = require("../controllers/storefrontSettingsController");
const { requireShop } = require("../middleware/auth");

const router = express.Router();

router.use(requireShop);
router.get("/", controller.getSettings);
router.put("/", controller.updateSettings);
router.post("/reset", controller.resetSettings);

module.exports = router;
