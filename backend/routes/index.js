const express = require("express");
const productRoutes = require("./products");
const quizRoutes = require("./quizzes");
const matchRoutes = require("./match");
const bundleRoutes = require("./bundles");
const landingPageRoutes = require("./landingPages");
const analyticsRoutes = require("./analytics");
const storefrontSettingsRoutes = require("./storefrontSettings");

const router = express.Router();

router.use("/products", productRoutes);
router.use("/quizzes", quizRoutes);
router.use("/match", matchRoutes);
router.use("/bundles", bundleRoutes);
router.use("/landing-pages", landingPageRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/storefront-settings", storefrontSettingsRoutes);

module.exports = router;
