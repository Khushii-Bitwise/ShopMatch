const mongoose = require("mongoose");

const storefrontCustomizationSchema = new mongoose.Schema(
  {
    shopDomain: { type: String, required: true, unique: true, lowercase: true, trim: true },
    settings: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, collection: "tbl_storefront_customizations" }
);

module.exports = mongoose.model("StorefrontCustomization", storefrontCustomizationSchema);
