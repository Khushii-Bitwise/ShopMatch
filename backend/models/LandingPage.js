const mongoose = require("mongoose");

const landingPageSchema = new mongoose.Schema(
  {
    shopDomain: {
      type: String,
      required: true,
      index: true,
      trim: true,
      lowercase: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    campaignSource: {
      type: String,
      enum: ["facebook", "instagram", "google_ads", "tiktok", "email", "other"],
      default: "facebook",
    },
    headline: {
      type: String,
      required: true,
      trim: true,
    },
    subheadline: {
      type: String,
      default: "",
      trim: true,
    },
    ctaLabel: {
      type: String,
      default: "Find My Match",
      trim: true,
    },
    heroImageUrl: {
      type: String,
      default: "",
      trim: true,
    },
    offerText: {
      type: String,
      default: "",
      trim: true,
    },
    trustText: {
      type: String,
      default: "Verified Reviews • Easy 7-Day Returns • Fast Checkout",
      trim: true,
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    completions: {
      type: Number,
      default: 0,
    },
    addToCarts: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: "tbl_landing_pages",
  }
);

landingPageSchema.index({ shopDomain: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model("LandingPage", landingPageSchema);
