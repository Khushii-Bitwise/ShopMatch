const express = require("express");
const productRoutes = require("./products");
const quizRoutes = require("./quizzes");

const router = express.Router();

router.use("/products", productRoutes);
router.use("/quizzes", quizRoutes);

module.exports = router;
