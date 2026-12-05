import { useState } from "react";
import { formatCommaList, parseCommaList } from "../../utils/helpers";

export default function ProductTagModal({ product, onSave, onCancel, saving }) {
  const [tagsText, setTagsText] = useState(formatCommaList(product.tags));
  const [compatibleText, setCompatibleText] = useState(formatCommaList(product.compatibleWith));
  const [occasionsText, setOccasionsText] = useState(formatCommaList(product.occasions));

  function handleSave() {
    onSave(product._id, {
      tags: parseCommaList(tagsText),
      compatibleWith: parseCommaList(compatibleText),
      occasions: parseCommaList(occasionsText),
    });
  }

  return (
    <s-section heading={`Edit Matching Data: ${product.title}`}>
      <s-stack direction="block" gap="base">
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="inline" gap="base" alignItems="center">
            {product.imageUrl ? (
              <s-thumbnail src={product.imageUrl} alt={product.title} size="small" />
            ) : null}
            <s-stack direction="block" gap="small-100">
              <s-text fontWeight="semibold">{product.title}</s-text>
              <s-text tone="subdued">
                {product.currency} {Number(product.price || 0).toFixed(2)}
              </s-text>
            </s-stack>
          </s-stack>
        </s-box>

        <s-text-field
          label="Product Tags (comma-separated, for Match Score)"
          autocomplete="off"
          value={tagsText}
          placeholder="e.g. dry-skin, vitamin-c, daily-use"
          onInput={(e) => setTagsText(e.currentTarget.value)}
          onChange={(e) => setTagsText(e.currentTarget.value)}
        />

        <s-text-field
          label="Compatible With (comma-separated, for Compatibility Checker)"
          autocomplete="off"
          value={compatibleText}
          placeholder="e.g. iPhone 15, iPhone 16, USB-C"
          onInput={(e) => setCompatibleText(e.currentTarget.value)}
          onChange={(e) => setCompatibleText(e.currentTarget.value)}
        />

        <s-text-field
          label="Gift Occasions (comma-separated, for Smart Gift Finder)"
          autocomplete="off"
          value={occasionsText}
          placeholder="e.g. birthday, anniversary, diwali"
          onInput={(e) => setOccasionsText(e.currentTarget.value)}
          onChange={(e) => setOccasionsText(e.currentTarget.value)}
        />

        <s-stack direction="inline" gap="base">
          <s-button variant="primary" disabled={saving} onClick={handleSave}>
            {saving ? "Saving..." : "Save Metadata"}
          </s-button>
          <s-button onClick={onCancel}>Cancel</s-button>
        </s-stack>
      </s-stack>
    </s-section>
  );
}
