const mongoose = require("mongoose");

const shopSchema = new mongoose.Schema(
  {
    shopDomain: { type: String, required: true, unique: true, lowercase: true, trim: true },
    isActive: { type: Boolean, default: true },
    lastProductSyncAt: { type: Date, default: null },
    currency: { type: String, default: "USD" },
  },
  { timestamps: true, collection: "tbl_shops" }
);

module.exports = mongoose.model("Shop", shopSchema);
