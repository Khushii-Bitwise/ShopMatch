const quizService = require("../services/quizService");
const { asyncHandler } = require("../utils/helpers");

const getQuizzes = asyncHandler(async (req, res) => {
  const activeOnly = req.query.activeOnly === "true";
  const quizzes = await quizService.listQuizzes(req.shopDomain, { activeOnly });
  res.json({ ok: true, count: quizzes.length, quizzes });
});

const getQuiz = asyncHandler(async (req, res) => {
  const quiz = await quizService.getQuizById(req.shopDomain, req.params.id);
  if (!quiz) {
    return res.status(404).json({ ok: false, error: "Quiz not found" });
  }
  return res.json({ ok: true, quiz });
});

const createQuiz = asyncHandler(async (req, res) => { 
  const quiz = await quizService.createQuiz(req.shopDomain, req.body);
  res.status(201).json({ ok: true, quiz });
});

const updateQuiz = asyncHandler(async (req, res) => {
  const quiz = await quizService.updateQuiz(req.shopDomain, req.params.id, req.body);
  if (!quiz) {
    return res.status(404).json({ ok: false, error: "Quiz not found" });
  }
  return res.json({ ok: true, quiz });
});

const deleteQuiz = asyncHandler(async (req, res) => {
  const deleted = await quizService.deleteQuiz(req.shopDomain, req.params.id);
  if (!deleted) {
    return res.status(404).json({ ok: false, error: "Quiz not found" });
  }
  return res.json({ ok: true, deletedId: req.params.id });
});

module.exports = {
  getQuizzes,
  getQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
};
