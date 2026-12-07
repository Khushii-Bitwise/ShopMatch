const mongoose = require("mongoose");

const quizOptionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    tags: [{ type: String, trim: true }],
    minPrice: { type: Number, default: null },
    maxPrice: { type: Number, default: null },
    nextQuestionId: { type: String, default: null },
  },
  { _id: false }
);

const quizQuestionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    text: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["single_choice", "multi_choice", "budget_range", "compatibility_input", "occasion_select"],
      default: "single_choice",
    },
    attributeKey: { type: String, default: "" },
    required: { type: Boolean, default: true },
    options: [quizOptionSchema],
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    shopDomain: { type: String, required: true, index: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    type: {
      type: String,
      enum: ["product_finder", "gift_finder", "compatibility"],
      default: "product_finder",
    },
    isActive: { type: Boolean, default: true },
    questions: [quizQuestionSchema],
  },
  { timestamps: true, collection: "tbl_quizzes" }
);

module.exports = mongoose.model("Quiz", quizSchema);
