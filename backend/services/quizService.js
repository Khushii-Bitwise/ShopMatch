const Quiz = require("../models/Quiz");

async function listQuizzes(shopDomain, { activeOnly = false } = {}) {
  const filter = { shopDomain };
  if (activeOnly) filter.isActive = true;
  return Quiz.find(filter).sort({ updatedAt: -1 }).lean();
}

async function getQuizById(shopDomain, quizId) {
  return Quiz.findOne({ _id: quizId, shopDomain }).lean();
}

async function createQuiz(shopDomain, data) {
  const quiz = new Quiz({
    shopDomain,
    title: data.title,
    description: data.description || "",
    type: data.type || "product_finder",
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    questions: Array.isArray(data.questions) ? data.questions : [],
  });
  return quiz.save();
}

async function updateQuiz(shopDomain, quizId, data) {
  const updates = {};
  if (data.title !== undefined) updates.title = data.title;
  if (data.description !== undefined) updates.description = data.description;
  if (data.type !== undefined) updates.type = data.type;
  if (data.isActive !== undefined) updates.isActive = Boolean(data.isActive);
  if (data.questions !== undefined) updates.questions = data.questions;

  return Quiz.findOneAndUpdate(
    { _id: quizId, shopDomain },
    { $set: updates },
    { new: true }
  ).lean();
}

async function deleteQuiz(shopDomain, quizId) {
  return Quiz.findOneAndDelete({ _id: quizId, shopDomain }).lean();
}

module.exports = {
  listQuizzes,
  getQuizById,
  createQuiz,
  updateQuiz,
  deleteQuiz,
};
