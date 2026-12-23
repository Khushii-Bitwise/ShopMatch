const mongoose = require("mongoose");

const storefrontSchemaModel = new mongoose.Schema(
  {
    shopDomain: { type: String, required: true, unique: true, lowercase: true, trim: true },
    fields: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { timestamps: true, collection: "tbl_storefront_schema" }
);

module.exports = mongoose.model("StorefrontSchema", storefrontSchemaModel);
