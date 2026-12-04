const express = require("express");
const quizController = require("../controllers/quizController");
const { requireShop } = require("../middleware/auth");
const { validateRequiredFields } = require("../middleware/validation");

const router = express.Router();

router.use(requireShop);

router.get("/", quizController.getQuizzes);
router.get("/:id", quizController.getQuiz);
router.post("/", validateRequiredFields(["title"]), quizController.createQuiz);
router.put("/:id", quizController.updateQuiz);
router.delete("/:id", quizController.deleteQuiz);

module.exports = router;
