const express = require("express");
const productRoutes = require("./products");
const quizRoutes = require("./quizzes");
const matchRoutes = require("./match");
const bundleRoutes = require("./bundles");

const router = express.Router();

router.use("/products", productRoutes);
router.use("/quizzes", quizRoutes);
router.use("/match", matchRoutes);
router.use("/bundles", bundleRoutes);

module.exports = router;
