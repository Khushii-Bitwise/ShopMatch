const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    shopDomain: { type: String, required: true, index: true, lowercase: true, trim: true },
    shopifyProductId: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    handle: { type: String, default: "" },
    description: { type: String, default: "" },
    productType: { type: String, default: "" },
    vendor: { type: String, default: "" },
    tags: [{ type: String, trim: true }],
    imageUrl: { type: String, default: "" },
    defaultVariantId: { type: String, default: "" },
    price: { type: Number, default: 0 },
    currency: { type: String, default: "USD" },
    // Structured attributes for #3 Product Match Score (e.g. { skinType: ["dry"], style: ["casual"] })
    attributes: { type: mongoose.Schema.Types.Mixed, default: {} },
    // Compatible models/devices for #8 Product Compatibility Checker
    compatibleWith: [{ type: String, trim: true }],
    // Gift occasions for #7 Smart Gift Finder
    occasions: [{ type: String, trim: true }],
    status: { type: String, default: "active" },
  },
  { timestamps: true, collection: "tbl_products" }
);

productSchema.index({ shopDomain: 1, shopifyProductId: 1 }, { unique: true });

module.exports = mongoose.model("Product", productSchema);
