const express = require("express");
const matchController = require("../controllers/matchController");
const { requireShop } = require("../middleware/auth");

const router = express.Router();

router.use(requireShop);

router.post("/", matchController.matchProducts);

module.exports = router;
