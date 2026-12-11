const mongoose = require("mongoose");

const analyticsEventSchema = new mongoose.Schema(
  {
    shopDomain: {
      type: String,
      required: true,
      index: true,
      trim: true,
      lowercase: true,
    },
    sessionId: {
      type: String,
      required: true,
      trim: true,
    },
    eventType: {
      type: String,
      required: true,
      enum: [
        "page_view",
        "quiz_started",
        "quiz_start",
        "question_answered",
        "quiz_completed",
        "quiz_complete",
        "products_recommended",
        "product_clicked",
        "add_to_cart",
        "bundle_add_to_cart",
        "checkout_started",
        "order_placed",
        "order_attributed",
      ],
    },
    occurredAt: {
      type: Date,
      default: Date.now,
    },
    landingPageSlug: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    productId: {
      type: String,
      default: null,
    },
    answerValue: {
      type: String,
      default: null,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      default: null,
    },
    landingPageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LandingPage",
      default: null,
    },
    productIds: {
      type: [String],
      default: [],
    },
    preferences: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    questionId: {
      type: String,
      default: "",
      trim: true,
    },
    utmSource: {
      type: String,
      default: "",
      trim: true,
    },
    utmMedium: {
      type: String,
      default: "",
      trim: true,
    },
    utmCampaign: {
      type: String,
      default: "",
      trim: true,
    },
    orderId: {
      type: String,
      default: null,
    },
    revenue: {
      type: Number,
      default: 0,
    },
    orderStatus: {
      type: String,
      enum: ["paid", "cancelled", "refunded"],
      default: "paid",
    },
  },
  {
    timestamps: true,
    collection: "tbl_analytics_events",
  }
);

analyticsEventSchema.index({ shopDomain: 1, occurredAt: -1 });
analyticsEventSchema.index({ shopDomain: 1, eventType: 1 });
analyticsEventSchema.index({ sessionId: 1 });
analyticsEventSchema.index({ shopDomain: 1, createdAt: -1 });
analyticsEventSchema.index({ shopDomain: 1, sessionId: 1 });
analyticsEventSchema.index(
  { shopDomain: 1, orderId: 1 },
  {
    unique: true,
    partialFilterExpression: { orderId: { $type: "string" } },
  }
);

module.exports = mongoose.model("AnalyticsEvent", analyticsEventSchema);
