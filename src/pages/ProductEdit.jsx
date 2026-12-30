import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router";
import {
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  Divider,
  InlineGrid,
  InlineStack,
  Page,
  Text,
} from "@shopify/polaris";
import { ArrowLeftIcon, RefreshIcon } from "@shopify/polaris-icons";
import ProductTagModal from "../components/Catalog/ProductTagModal";
import StatusBanner from "../components/Common/StatusBanner";
import UnsavedChangesBanner from "../components/Common/UnsavedChangesBanner";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";

export default function ProductEdit({ api, onNavigate }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [banner, setBanner] = useState({ tone: "info", message: "" });
  const saveRef = useRef(null);
  const { pendingLeave, requestLeave, clearPendingLeave, confirmDiscard } = useUnsavedChanges(
    Boolean(product) && isDirty
  );

  const guardedNavigate = useCallback(
    (path) => {
      if (onNavigate) requestLeave(() => onNavigate(path));
    },
    [onNavigate, requestLeave]
  );

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.getProduct(id);
      setProduct(res.product || null);
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
    } finally {
      setLoading(false);
    }
  }, [api, id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  async function handleSaveMetadata(productId, payload) {
    setSaving(true);
    try {
      const res = await api.updateProductMetadata(productId, payload);
      setProduct(res.product || product);
      setIsDirty(false);
      clearPendingLeave();
      setBanner({ tone: "success", message: "Product tags and compatibility saved!" });
      return true;
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
      return false;
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page>
      <BlockStack gap="500">
        <BlockStack gap="200">
          <Box>
            <Button
              variant="tertiary"
              icon={ArrowLeftIcon}
              onClick={() => guardedNavigate("/app/catalog")}
            >
              Back to Catalog
            </Button>
          </Box>
          <InlineStack align="space-between" blockAlign="center" gap="400" wrap>
            <BlockStack gap="100">
              <Text variant="headingXl" as="h1" fontWeight="bold">
                Edit Matching Data
              </Text>
              {product ? (
                <Text variant="bodyMd" tone="subdued">
                  {product.title}
                </Text>
              ) : null}
            </BlockStack>
            <InlineStack gap="200" blockAlign="center">
              <Button
                variant="secondary"
                onClick={() => guardedNavigate("/app")}
              >
                Go to Dashboard
              </Button>
              <Button
                variant="secondary"
                icon={RefreshIcon}
                loading={loading}
                onClick={loadProduct}
              >
                Refresh
              </Button>
            </InlineStack>
          </InlineStack>
        </BlockStack>

        <StatusBanner
          tone={banner.tone}
          message={banner.message}
          onDismiss={() => setBanner({ tone: "info", message: "" })}
        />

        <UnsavedChangesBanner
          visible={Boolean(pendingLeave)}
          saving={saving}
          onSaveAndLeave={async () => {
            const ok = await saveRef.current?.();
            if (ok) confirmDiscard();
          }}
          onDiscard={() => {
            setIsDirty(false);
            confirmDiscard();
          }}
          onKeepEditing={clearPendingLeave}
        />

        {loading && !product ? (
          <Card padding="400">
            <BlockStack gap="200">
              <Text variant="headingMd" as="h2" fontWeight="semibold">
                Loading Product
              </Text>
              <Text variant="bodyMd" tone="subdued">
                Loading product details...
              </Text>
            </BlockStack>
          </Card>
        ) : !product ? (
          <Card padding="400">
            <BlockStack gap="300">
              <Text variant="headingMd" as="h2" fontWeight="semibold">
                Product Not Found
              </Text>
              <Text variant="bodyMd" tone="subdued">
                Could not find this product. Return to Catalog &amp; Sync to select a product.
              </Text>
              <Box>
                <Button variant="primary" onClick={() => onNavigate("/app/catalog")}>
                  Back to Catalog
                </Button>
              </Box>
            </BlockStack>
          </Card>
        ) : (
          <InlineGrid columns={{ xs: 1, lg: "2fr 1fr" }} gap="400" alignItems="start">
            <ProductTagModal
              key={product._id}
              product={product}
              saving={saving}
              onSave={handleSaveMetadata}
              onDirtyChange={setIsDirty}
              onRegisterSave={(fn) => {
                saveRef.current = fn;
              }}
              onCancel={() => guardedNavigate("/app/catalog")}
            />

            <Card padding="400">
              <BlockStack gap="300">
                <Text variant="headingMd" as="h2" fontWeight="semibold">
                  Matching Data Guide
                </Text>

                <BlockStack gap="100">
                  <InlineStack gap="200" blockAlign="center">
                    <Text variant="bodyMd" fontWeight="semibold">
                      Product Tags
                    </Text>
                    <Badge tone="info">#3</Badge>
                  </InlineStack>
                  <Text variant="bodySm" tone="subdued">
                    Used by Product Match Score (#3) to match against quiz option tags.
                  </Text>
                </BlockStack>

                <Divider />

                <BlockStack gap="100">
                  <InlineStack gap="200" blockAlign="center">
                    <Text variant="bodyMd" fontWeight="semibold">
                      Compatible With
                    </Text>
                    <Badge tone="info">#8</Badge>
                  </InlineStack>
                  <Text variant="bodySm" tone="subdued">
                    Used by Compatibility Checker (#8) to filter products for a shopper&apos;s device or model (e.g. iPhone, Android, USB-C).
                  </Text>
                </BlockStack>

                <Divider />

                <BlockStack gap="100">
                  <InlineStack gap="200" blockAlign="center">
                    <Text variant="bodyMd" fontWeight="semibold">
                      Gift Occasions
                    </Text>
                    <Badge tone="info">#7</Badge>
                  </InlineStack>
                  <Text variant="bodySm" tone="subdued">
                    Used by Smart Gift Finder (#7) to recommend items for specific occasions (e.g. birthday, anniversary).
                  </Text>
                </BlockStack>
              </BlockStack>
            </Card>
          </InlineGrid>
        )}
      </BlockStack>
    </Page>
  );
}
