import { useCallback, useEffect, useRef, useState } from "react";
import {
  Banner,
  BlockStack,
  Box,
  Button,
  Card,
  Divider,
  InlineStack,
  Modal,
  Page,
  Text,
} from "@shopify/polaris";
import {
  ArrowLeftIcon,
  PlusCircleIcon,
  QuestionCircleIcon,
  RefreshIcon,
} from "@shopify/polaris-icons";
import BundleList from "../components/Bundles/BundleList";
import BundleForm from "../components/Bundles/BundleForm";
import StatusBanner from "../components/Common/StatusBanner";
import UnsavedChangesBanner from "../components/Common/UnsavedChangesBanner";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";

export default function Bundles({ api, onNavigate }) {
  const [bundles, setBundles] = useState([]);
  const [products, setProducts] = useState([]);
  const [editingBundle, setEditingBundle] = useState(null);
  const [deletingBundle, setDeletingBundle] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [banner, setBanner] = useState({ tone: "info", message: "" });
  const saveRef = useRef(null);
  const { pendingLeave, requestLeave, clearPendingLeave, confirmDiscard } = useUnsavedChanges(
    showForm && isDirty
  );

  const guardedNavigate = useCallback(
    (path) => {
      if (onNavigate) requestLeave(() => onNavigate(path));
    },
    [onNavigate, requestLeave]
  );

  const loadData = useCallback(async () => {
    setRefreshing(true);
    try {
      const [bundleRes, prodRes] = await Promise.all([
        api.getBundles(),
        api.getProducts({ page: 1, limit: 100 }),
      ]);
      setBundles(bundleRes.bundles || []);
      setProducts(prodRes.products || []);
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
    } finally {
      setRefreshing(false);
    }
  }, [api]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSave(payload) {
    setSaving(true);
    try {
      if (editingBundle?._id) {
        await api.updateBundle(editingBundle._id, payload);
        setBanner({ tone: "success", message: "Bundle updated!" });
      } else {
        await api.createBundle(payload);
        setBanner({ tone: "success", message: "New bundle created!" });
      }
      setShowForm(false);
      setEditingBundle(null);
      setIsDirty(false);
      clearPendingLeave();
      await loadData();
      return true;
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingBundle?._id) return;
    setDeleting(true);
    try {
      await api.deleteBundle(deletingBundle._id);
      setBanner({ tone: "success", message: `Deleted "${deletingBundle.title}".` });
      setDeletingBundle(null);
      await loadData();
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Page>
      <BlockStack gap="500">
        <Box paddingBlockEnd="200">
          <InlineStack align="space-between" blockAlign="center" gap="400" wrap>
            <InlineStack gap="300" blockAlign="center">
              <Button
                variant="tertiary"
                icon={ArrowLeftIcon}
                accessibilityLabel="Back to Dashboard"
                onClick={() => guardedNavigate("/app")}
              />
              <BlockStack gap="100">
                <Text variant="headingXl" as="h1" fontWeight="bold">
                  Bundles
                </Text>
                <Text variant="bodyMd" tone="subdued">
                  Combine synced products with optional discounts for quiz matches.
                </Text>
              </BlockStack>
            </InlineStack>
            <InlineStack gap="200" blockAlign="center">
              <Button
                variant="secondary"
                icon={QuestionCircleIcon}
                onClick={() => setShowHelp(true)}
              >
                How to use
              </Button>
              <Button
                variant="secondary"
                icon={RefreshIcon}
                loading={refreshing}
                onClick={loadData}
              >
                Refresh
              </Button>
              {!showForm ? (
                <Button
                  variant="primary"
                  icon={PlusCircleIcon}
                  onClick={() => {
                    setEditingBundle(null);
                    setDeletingBundle(null);
                    setShowForm(true);
                  }}
                >
                  Create Bundle
                </Button>
              ) : null}
            </InlineStack>
          </InlineStack>
        </Box>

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

        {showForm ? (
          <>
            <Box>
              <Button
                variant="tertiary"
                icon={ArrowLeftIcon}
                onClick={() =>
                  requestLeave(() => {
                    setShowForm(false);
                    setEditingBundle(null);
                    setIsDirty(false);
                  })
                }
              >
                Back to Bundles
              </Button>
            </Box>
            <BundleForm
              key={editingBundle?._id || "new"}
              initialBundle={editingBundle}
              products={products}
              saving={saving}
              onSave={handleSave}
              onDirtyChange={setIsDirty}
              onRegisterSave={(fn) => {
                saveRef.current = fn;
              }}
              onCancel={() =>
                requestLeave(() => {
                  setShowForm(false);
                  setEditingBundle(null);
                  setIsDirty(false);
                })
              }
            />
          </>
        ) : (
          <>
            {deletingBundle ? (
              <Card padding="400">
                <BlockStack gap="300">
                  <Text variant="headingMd" as="h2" fontWeight="semibold">
                    Confirm Bundle Deletion
                  </Text>
                  <Banner tone="warning">
                    Are you sure you want to delete &quot;{deletingBundle.title}&quot;? This action cannot be undone.
                  </Banner>
                  <InlineStack gap="200">
                    <Button
                      variant="primary"
                      tone="critical"
                      loading={deleting}
                      disabled={deleting}
                      onClick={handleConfirmDelete}
                    >
                      {deleting ? "Deleting..." : "Yes, Delete Bundle"}
                    </Button>
                    <Button disabled={deleting} onClick={() => setDeletingBundle(null)}>
                      Cancel
                    </Button>
                  </InlineStack>
                </BlockStack>
              </Card>
            ) : null}

            <BundleList
              bundles={bundles}
              onCreateNew={() => {
                setEditingBundle(null);
                setDeletingBundle(null);
                setShowForm(true);
              }}
              onEdit={(bundle) => {
                setEditingBundle(bundle);
                setDeletingBundle(null);
                setShowForm(true);
              }}
              onDelete={(bundle) => setDeletingBundle(bundle)}
            />
          </>
        )}
      </BlockStack>

      <Modal
        open={showHelp}
        onClose={() => setShowHelp(false)}
        title="How to use"
        primaryAction={{
          content: "Got it",
          onAction: () => setShowHelp(false),
        }}
      >
        <Modal.Section>
          <BlockStack gap="300">
            <BlockStack gap="100">
              <Text variant="bodyMd" fontWeight="semibold">
                1. Combine Products
              </Text>
              <Text variant="bodySm" tone="subdued">
                Pick 2 or more synced products and set an optional percentage or fixed discount.
              </Text>
            </BlockStack>

            <Divider />

            <BlockStack gap="100">
              <Text variant="bodyMd" fontWeight="semibold">
                2. Budget-Anchored Matching
              </Text>
              <Text variant="bodySm" tone="subdued">
                When shoppers complete a quiz with a Budget Range, only bundles priced within their budget are recommended.
              </Text>
            </BlockStack>

            <Divider />

            <BlockStack gap="100">
              <Text variant="bodyMd" fontWeight="semibold">
                3. Zero Storefront Setup
              </Text>
              <Text variant="bodySm" tone="subdued">
                Active bundles appear automatically inside your Storefront Shopping Assistant with 1-click Add Bundle to Cart.
              </Text>
            </BlockStack>
          </BlockStack>
        </Modal.Section>
      </Modal>
    </Page>
  );
}
