import { useEffect, useMemo, useState } from "react";
import { Banner, BlockStack, Button, Card, InlineStack, Text } from "@shopify/polaris";
import { formatCommaList, parseCommaList } from "../../utils/helpers";
import { useIsMobile } from "../../hooks/useIsMobile";

function calculatePreviewPricing(selectedProducts, discountType, discountValue) {
  const originalPrice = selectedProducts.reduce((sum, p) => sum + (Number(p?.price) || 0), 0);
  const raw = Math.max(0, Number(discountValue) || 0);
  let savings = 0;

  if (discountType === "percentage") {
    savings = originalPrice * (Math.min(95, raw) / 100);
  } else if (discountType === "fixed") {
    savings = Math.min(originalPrice, raw);
  }

  const bundlePrice = Math.max(0, originalPrice - savings);
  const currency = selectedProducts[0]?.currency || "USD";
  return {
    originalPrice: originalPrice.toFixed(2),
    savings: savings.toFixed(2),
    bundlePrice: bundlePrice.toFixed(2),
    currency,
  };
}

export default function BundleForm({
  initialBundle,
  products,
  saving,
  onSave,
  onCancel,
  onDirtyChange,
  onRegisterSave,
}) {
  const isMobile = useIsMobile();
  const isEditing = Boolean(initialBundle?._id);
  const [title, setTitle] = useState(initialBundle?.title || "");
  const [description, setDescription] = useState(initialBundle?.description || "");
  const [productIds, setProductIds] = useState(
    (initialBundle?.productIds || []).map((id) => String(id))
  );
  const [discountType, setDiscountType] = useState(initialBundle?.discountType || "percentage");
  const [discountValue, setDiscountValue] = useState(
    initialBundle?.discountValue !== undefined ? String(initialBundle.discountValue) : "10"
  );
  const [tagsText, setTagsText] = useState(formatCommaList(initialBundle?.tags || []));
  const [compatibleText, setCompatibleText] = useState(
    formatCommaList(initialBundle?.compatibleWith || [])
  );
  const [occasionsText, setOccasionsText] = useState(
    formatCommaList(initialBundle?.occasions || [])
  );
  const [isActive, setIsActive] = useState(
    initialBundle?.isActive !== undefined ? initialBundle.isActive : true
  );
  const [productSearch, setProductSearch] = useState("");
  const [showAllProducts, setShowAllProducts] = useState(false);

  const selectedProducts = (products || []).filter((p) => productIds.includes(String(p._id)));
  const pricing = calculatePreviewPricing(selectedProducts, discountType, discountValue);

  const filteredProducts = (products || []).filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      String(p.title || "").toLowerCase().includes(q) ||
      (p.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  });

  function toggleProduct(id, checked) {
    const strId = String(id);
    setProductIds((prev) => {
      if (checked) {
        return prev.includes(strId) ? prev : [...prev, strId];
      }
      return prev.filter((item) => item !== strId);
    });
  }

  const canSave = Boolean(title.trim()) && productIds.length >= 2;

  const initialSnapshot = useMemo(
    () =>
      JSON.stringify({
        title: initialBundle?.title || "",
        description: initialBundle?.description || "",
        productIds: (initialBundle?.productIds || []).map((id) => String(id)),
        discountType: initialBundle?.discountType || "percentage",
        discountValue:
          initialBundle?.discountValue !== undefined ? String(initialBundle.discountValue) : "10",
        tagsText: formatCommaList(initialBundle?.tags || []),
        compatibleText: formatCommaList(initialBundle?.compatibleWith || []),
        occasionsText: formatCommaList(initialBundle?.occasions || []),
        isActive: initialBundle?.isActive !== undefined ? initialBundle.isActive : true,
      }),
    [initialBundle]
  );

  const currentSnapshot = JSON.stringify({
    title,
    description,
    productIds,
    discountType,
    discountValue,
    tagsText,
    compatibleText,
    occasionsText,
    isActive,
  });
  const isDirty = currentSnapshot !== initialSnapshot;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  function handleSubmit() {
    if (!canSave) return false;
    return onSave({
      title: title.trim(),
      description: description.trim(),
      productIds,
      discountType,
      discountValue: discountType === "none" ? 0 : Math.max(0, Number(discountValue) || 0),
      tags: parseCommaList(tagsText),
      compatibleWith: parseCommaList(compatibleText),
      occasions: parseCommaList(occasionsText),
      isActive,
    });
  }

  useEffect(() => {
    onRegisterSave?.(() => handleSubmit());
  });

  return (
    <Card padding="500">
      <BlockStack gap="400">
        <Text variant="headingMd" as="h2" fontWeight="semibold">
          {isEditing ? `Edit Bundle: ${initialBundle.title}` : "Create New Bundle"}
        </Text>
        <s-stack direction="block" gap="large">
        <s-text-field
          label="Bundle Title"
          autocomplete="off"
          required
          value={title}
          placeholder="e.g. Complete Audio Starter Kit"
          onInput={(e) => setTitle(e.currentTarget.value)}
          onChange={(e) => setTitle(e.currentTarget.value)}
        />

        <s-text-field
          label="Description"
          autocomplete="off"
          value={description}
          placeholder="Short description shown on storefront"
          onInput={(e) => setDescription(e.currentTarget.value)}
          onChange={(e) => setDescription(e.currentTarget.value)}
        />

        <s-grid gridTemplateColumns={isMobile ? "1fr" : "1fr 1fr"} gap="base">
          <s-select
            label="Discount Type"
            value={discountType}
            onChange={(e) => setDiscountType(e.currentTarget.value)}
          >
            <s-option value="percentage">Percentage (%)</s-option>
            <s-option value="fixed">Fixed Amount</s-option>
            <s-option value="none">No Discount</s-option>
          </s-select>

          {discountType !== "none" ? (
            <s-text-field
              label={discountType === "percentage" ? "Discount (%)" : "Discount Amount"}
              autocomplete="off"
              value={discountValue}
              placeholder={discountType === "percentage" ? "e.g. 15" : "e.g. 10"}
              onInput={(e) => setDiscountValue(e.currentTarget.value)}
              onChange={(e) => setDiscountValue(e.currentTarget.value)}
            />
          ) : null}
        </s-grid>

        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-text fontWeight="semibold">
              Select Bundle Products ({productIds.length} selected — minimum 2 required)
            </s-text>
            {selectedProducts.length > 0 ? (
              <s-stack direction="inline" gap="small-100" alignItems="center">
                <s-text tone="subdued">Selected:</s-text>
                {selectedProducts.map((p) => (
                  <s-button
                    key={String(p._id)}
                    variant="secondary"
                    onClick={() => toggleProduct(p._id, false)}
                  >
                    {p.title} ×
                  </s-button>
                ))}
              </s-stack>
            ) : null}
            <s-text-field
              label="Search synced products"
              autocomplete="off"
              value={productSearch}
              placeholder="Search by product title or tag..."
              onInput={(e) => setProductSearch(e.currentTarget.value)}
              onChange={(e) => setProductSearch(e.currentTarget.value)}
            />
            {!filteredProducts.length ? (
              <s-text tone="subdued">No synced products match your search.</s-text>
            ) : (
              <s-stack direction="block" gap="small-100">
                {(showAllProducts || productSearch.trim()
                  ? filteredProducts
                  : filteredProducts.slice(0, 5)
                ).map((product) => {
                  const id = String(product._id);
                  return (
                    <s-checkbox
                      key={id}
                      label={`${product.title} (${product.currency} ${Number(product.price || 0).toFixed(2)})`}
                      checked={productIds.includes(id)}
                      onChange={(e) => toggleProduct(id, e.currentTarget.checked)}
                    />
                  );
                })}
                {!productSearch.trim() && filteredProducts.length > 5 ? (
                  <s-box>
                    <s-button
                      variant="tertiary"
                      onClick={() => setShowAllProducts((prev) => !prev)}
                    >
                      {showAllProducts
                        ? "Show fewer products"
                        : `Show all ${filteredProducts.length} products`}
                    </s-button>
                  </s-box>
                ) : null}
              </s-stack>
            )}
          </s-stack>
        </s-box>

        {selectedProducts.length >= 2 ? (
          <Banner tone="info">
            <Text variant="bodyMd">
              Original Total: {pricing.currency} {pricing.originalPrice} • Savings: {pricing.currency}{" "}
              {pricing.savings} • Bundle Price: {pricing.currency} {pricing.bundlePrice}
            </Text>
          </Banner>
        ) : (
          <Banner tone="warning">
            <Text variant="bodyMd">
              Select at least 2 products and enter a Bundle Title to save.
            </Text>
          </Banner>
        )}

        <s-text-field
          label="Bundle Tags (optional, comma-separated)"
          autocomplete="off"
          value={tagsText}
          placeholder="Inherited from products automatically; add extra tags if needed"
          onInput={(e) => setTagsText(e.currentTarget.value)}
          onChange={(e) => setTagsText(e.currentTarget.value)}
        />

        <s-grid gridTemplateColumns={isMobile ? "1fr" : "1fr 1fr"} gap="base">
          <s-text-field
            label="Compatible With (optional)"
            autocomplete="off"
            value={compatibleText}
            placeholder="e.g. iPhone, USB-C"
            onInput={(e) => setCompatibleText(e.currentTarget.value)}
            onChange={(e) => setCompatibleText(e.currentTarget.value)}
          />
          <s-text-field
            label="Gift Occasions (optional)"
            autocomplete="off"
            value={occasionsText}
            placeholder="e.g. Birthday, Anniversary"
            onInput={(e) => setOccasionsText(e.currentTarget.value)}
            onChange={(e) => setOccasionsText(e.currentTarget.value)}
          />
        </s-grid>

        <s-checkbox
          label="Active (Visible in Storefront Assistant)"
          checked={isActive}
          onChange={(e) => setIsActive(e.currentTarget.checked)}
        />

        <InlineStack align="end" gap="200">
          <Button onClick={onCancel}>Cancel</Button>
          <Button
            variant="primary"
            loading={saving}
            disabled={saving || !canSave}
            onClick={handleSubmit}
          >
            {saving ? "Saving..." : "Save Bundle"}
          </Button>
        </InlineStack>
        </s-stack>
      </BlockStack>
    </Card>
  );
}
