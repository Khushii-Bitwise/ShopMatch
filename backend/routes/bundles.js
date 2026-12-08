const express = require("express");
const bundleController = require("../controllers/bundleController");
const { requireShop } = require("../middleware/auth");
const { validateRequiredFields } = require("../middleware/validation");

const router = express.Router();

router.use(requireShop);

router.get("/", bundleController.getBundles);
router.get("/:id", bundleController.getBundle);
router.post("/", validateRequiredFields(["title"]), bundleController.createBundle);
router.put("/:id", bundleController.updateBundle);
router.delete("/:id", bundleController.deleteBundle);

module.exports = router;
