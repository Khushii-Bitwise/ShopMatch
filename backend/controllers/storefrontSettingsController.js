const StorefrontCustomization = require("../models/StorefrontCustomization");
const StorefrontSchema = require("../models/StorefrontSchema");

async function loadSchema(shopDomain) {
  const doc =
    (await StorefrontSchema.findOne({ shopDomain }).lean()) ||
    (await StorefrontSchema.findOne({ shopDomain: "__default__" }).lean());
  const fields = Array.isArray(doc?.fields) ? doc.fields : [];
  return [...fields].sort((a, b) => (a.order || 0) - (b.order || 0));
}

function getDefaultSettings(schema) {
  return schema.reduce((acc, field) => {
    acc[field.key] = field.defaultValue;
    return acc;
  }, {});
}

function sanitizeSettings(schema, input = {}) {
  const defaults = getDefaultSettings(schema);
  const sanitized = { ...defaults };

  for (const field of schema) {
    if (!(field.key in input)) continue;
    const val = input[field.key];
    if (field.type === "checkbox") {
      sanitized[field.key] = Boolean(val);
    } else if (field.type === "select") {
      const valid = (field.options || []).some((opt) => opt.value === val);
      sanitized[field.key] = valid ? val : field.defaultValue;
    } else {
      let text = String(val ?? "").trim() || field.defaultValue;
      if (field.maxLength) text = text.slice(0, field.maxLength);
      sanitized[field.key] = text;
    }
  }

  return sanitized;
}

exports.getSettings = async (req, res, next) => {
  try {
    const schema = await loadSchema(req.shopDomain);
    const defaults = getDefaultSettings(schema);
    const doc = await StorefrontCustomization.findOneAndUpdate(
      { shopDomain: req.shopDomain },
      { $setOnInsert: { settings: defaults } },
      { upsert: true, new: true }
    ).lean();
    const settings = sanitizeSettings(schema, doc?.settings || {});
    res.json({ schema, settings });
  } catch (err) {
    next(err);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const schema = await loadSchema(req.shopDomain);
    const settings = sanitizeSettings(schema, req.body?.settings || {});
    await StorefrontCustomization.findOneAndUpdate(
      { shopDomain: req.shopDomain },
      { $set: { settings } },
      { upsert: true, new: true }
    );
    res.json({ schema, settings });
  } catch (err) {
    next(err);
  }
};

exports.resetSettings = async (req, res, next) => {
  try {
    const schema = await loadSchema(req.shopDomain);
    const settings = getDefaultSettings(schema);
    await StorefrontCustomization.findOneAndUpdate(
      { shopDomain: req.shopDomain },
      { $set: { settings } },
      { upsert: true, new: true }
    );
    res.json({ schema, settings });
  } catch (err) {
    next(err);
  }
};
