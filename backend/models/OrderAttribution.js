const mongoose = require("mongoose");

const orderAttributionSchema = new mongoose.Schema(
  {
    shopDomain: {
      type: String,
      required: true,
      index: true,
      trim: true,
      lowercase: true,
    },
    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    landingPageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LandingPage",
      default: null,
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      default: null,
    },
    revenue: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: "INR",
      trim: true,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    lineItemProductIds: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "tbl_orders_attribution",
  }
);

orderAttributionSchema.index({ shopDomain: 1, createdAt: -1 });
orderAttributionSchema.index({ shopDomain: 1, landingPageId: 1 });

module.exports = mongoose.model("OrderAttribution", orderAttributionSchema);
