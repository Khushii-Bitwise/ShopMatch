import { useEffect, useMemo, useState } from "react";
import { formatCommaList, parseCommaList, validateMetadataList } from "../../utils/helpers";

export default function ProductTagModal({
  product,
  onSave,
  onCancel,
  saving,
  onDirtyChange,
  onRegisterSave,
}) {
  const [tagsText, setTagsText] = useState(formatCommaList(product.tags));
  const [compatibleText, setCompatibleText] = useState(formatCommaList(product.compatibleWith));
  const [occasionsText, setOccasionsText] = useState(formatCommaList(product.occasions));
  const [errors, setErrors] = useState({ tags: "", compatibleWith: "", occasions: "" });

  const initialSnapshot = useMemo(
    () =>
      JSON.stringify({
        tagsText: formatCommaList(product.tags),
        compatibleText: formatCommaList(product.compatibleWith),
        occasionsText: formatCommaList(product.occasions),
      }),
    [product]
  );

  const isDirty =
    JSON.stringify({ tagsText, compatibleText, occasionsText }) !== initialSnapshot;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  function handleSave() {
    const tags = parseCommaList(tagsText);
    const compatibleWith = parseCommaList(compatibleText);
    const occasions = parseCommaList(occasionsText);

    const nextErrors = {
      tags: validateMetadataList(tags, "Product Tags"),
      compatibleWith: validateMetadataList(compatibleWith, "Compatible With"),
      occasions: validateMetadataList(occasions, "Gift Occasions"),
    };

    setErrors(nextErrors);
    if (nextErrors.tags || nextErrors.compatibleWith || nextErrors.occasions) {
      return false;
    }

    return onSave(product._id, {
      tags,
      compatibleWith,
      occasions,
    });
  }

  useEffect(() => {
    onRegisterSave?.(() => handleSave());
  });

  return (
    <s-section heading={`Edit Matching Data: ${product.title}`}>
      <s-stack direction="block" gap="base">
        <s-stack direction="inline" justifyContent="end" gap="small-100">
          <s-button onClick={onCancel}>Cancel</s-button>
          <s-button variant="primary" disabled={saving} onClick={handleSave}>
            {saving ? "Saving..." : "Save Metadata"}
          </s-button>
        </s-stack>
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
          error={errors.tags || undefined}
          placeholder="e.g. dry-skin, vitamin-c, daily-use"
          onInput={(e) => {
            setTagsText(e.currentTarget.value);
            if (errors.tags) setErrors((prev) => ({ ...prev, tags: "" }));
          }}
          onChange={(e) => setTagsText(e.currentTarget.value)}
        />

        <s-text-field
          label="Compatible With (comma-separated, for Compatibility Checker)"
          autocomplete="off"
          value={compatibleText}
          error={errors.compatibleWith || undefined}
          placeholder="e.g. iPhone 15, iPhone 16, USB-C"
          onInput={(e) => {
            setCompatibleText(e.currentTarget.value);
            if (errors.compatibleWith) setErrors((prev) => ({ ...prev, compatibleWith: "" }));
          }}
          onChange={(e) => setCompatibleText(e.currentTarget.value)}
        />

        <s-text-field
          label="Gift Occasions (comma-separated, for Smart Gift Finder)"
          autocomplete="off"
          value={occasionsText}
          error={errors.occasions || undefined}
          placeholder="e.g. birthday, anniversary, diwali"
          onInput={(e) => {
            setOccasionsText(e.currentTarget.value);
            if (errors.occasions) setErrors((prev) => ({ ...prev, occasions: "" }));
          }}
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
