const express = require("express");
const productController = require("../controllers/productController");
const { requireShop } = require("../middleware/auth");

const router = express.Router();

router.use(requireShop);

router.get("/", productController.getProducts);
router.get("/:id", productController.getProduct);
router.post("/sync", productController.syncProducts);
router.patch("/:id/metadata", productController.updateProductMetadata);

module.exports = router;
