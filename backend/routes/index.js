const express = require("express");
const productRoutes = require("./products");
const quizRoutes = require("./quizzes");
const matchRoutes = require("./match");

const router = express.Router();

router.use("/products", productRoutes);
router.use("/quizzes", quizRoutes);
router.use("/match", matchRoutes);

module.exports = router;
