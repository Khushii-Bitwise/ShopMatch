import { useEffect, useMemo, useState } from "react";
import {
  BlockStack,
  Box,
  Button,
  Card,
  InlineStack,
  Text,
  TextField,
  Thumbnail,
} from "@shopify/polaris";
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
    <Card padding="400">
      <BlockStack gap="400">
        <Box
          padding="300"
          borderWidth="025"
          borderColor="border"
          borderRadius="200"
          background="bg-surface-secondary"
        >
          <InlineStack gap="300" blockAlign="center">
            {product.imageUrl ? (
              <Thumbnail source={product.imageUrl} alt={product.title} size="small" />
            ) : null}
            <BlockStack gap="100">
              <Text variant="bodyMd" fontWeight="semibold">
                {product.title}
              </Text>
              <Text variant="bodySm" tone="subdued">
                {product.currency} {Number(product.price || 0).toFixed(2)}
              </Text>
            </BlockStack>
          </InlineStack>
        </Box>

        <BlockStack gap="300">
          <TextField
            label="Product Tags (comma-separated, for Match Score)"
            autoComplete="off"
            value={tagsText}
            error={errors.tags || undefined}
            placeholder="e.g. dry-skin, vitamin-c, daily-use"
            onChange={(value) => {
              setTagsText(value);
              if (errors.tags) setErrors((prev) => ({ ...prev, tags: "" }));
            }}
          />

          <TextField
            label="Compatible With (comma-separated, for Compatibility Checker)"
            autoComplete="off"
            value={compatibleText}
            error={errors.compatibleWith || undefined}
            placeholder="e.g. iPhone 15, iPhone 16, USB-C"
            onChange={(value) => {
              setCompatibleText(value);
              if (errors.compatibleWith) setErrors((prev) => ({ ...prev, compatibleWith: "" }));
            }}
          />

          <TextField
            label="Gift Occasions (comma-separated, for Smart Gift Finder)"
            autoComplete="off"
            value={occasionsText}
            error={errors.occasions || undefined}
            placeholder="e.g. birthday, anniversary, diwali"
            onChange={(value) => {
              setOccasionsText(value);
              if (errors.occasions) setErrors((prev) => ({ ...prev, occasions: "" }));
            }}
          />
        </BlockStack>

        <InlineStack align="end" gap="200">
          <Button onClick={onCancel}>Cancel</Button>
          <Button variant="primary" loading={saving} disabled={saving} onClick={handleSave}>
            {saving ? "Saving..." : "Save Metadata"}
          </Button>
        </InlineStack>
      </BlockStack>
    </Card>
  );
}
