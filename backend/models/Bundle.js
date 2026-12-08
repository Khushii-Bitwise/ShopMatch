const mongoose = require("mongoose");

const bundleSchema = new mongoose.Schema(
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
    description: {
      type: String,
      default: "",
    },
    productIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
      default: [],
    },
    discountType: {
      type: String,
      enum: ["none", "percentage", "fixed"],
      default: "percentage",
    },
    discountValue: {
      type: Number,
      default: 10,
      min: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
    compatibleWith: {
      type: [String],
      default: [],
    },
    occasions: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "tbl_bundles",
  }
);

module.exports = mongoose.model("Bundle", bundleSchema);
