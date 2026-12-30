import { useCallback, useEffect, useRef, useState } from "react";
import BundleList from "../components/Bundles/BundleList";
import BundleForm from "../components/Bundles/BundleForm";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";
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
    <s-page heading="Bundle Builder">
      <s-box paddingBlockEnd="base">
        <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
          <s-stack direction="inline" alignItems="center" gap="small">
            <s-button
              variant="tertiary"
              icon="arrow-left"
              accessibilityLabel="Back to Dashboard"
              onClick={() => guardedNavigate("/app")}
            />
            <s-stack direction="block" gap="small-100">
              <s-heading>Bundles</s-heading>
              <s-text tone="subdued">Combine synced products with optional discounts for quiz matches.</s-text>
            </s-stack>
          </s-stack>
          <s-stack direction="inline" gap="small">
            <s-button
              variant="secondary"
              icon="question-circle"
              onClick={() => setShowHelp((v) => !v)}
            >
              How to use
            </s-button>
            <s-button variant="primary" icon="refresh" loading={refreshing} onClick={loadData}>
              Refresh
            </s-button>
            {!showForm ? (
              <s-button
                variant="primary"
                onClick={() => {
                  setEditingBundle(null);
                  setDeletingBundle(null);
                  setShowForm(true);
                }}
              >
                Create Bundle
              </s-button>
            ) : null}
          </s-stack>
        </s-stack>
      </s-box>
      <StatusBanner
        tone={banner.tone}
        message={banner.message}
        onDismiss={() => setBanner({ tone: "info", message: "" })}
      />
      {showHelp ? (
        <s-box paddingBlockEnd="base">
          <s-banner
            heading="How Bundles Work"
            tone="info"
            dismissible
            onDismiss={() => setShowHelp(false)}
          >
            <s-stack direction="block" gap="small-100">
              <s-text>
                <strong>1. Combine Products:</strong> Pick 2 or more synced products and set an optional percentage or fixed discount.
              </s-text>
              <s-text>
                <strong>2. Budget-Anchored Matching:</strong> When shoppers complete a quiz with a Budget Range, only bundles priced within their budget are recommended.
              </s-text>
              <s-text>
                <strong>3. Zero Storefront Setup:</strong> Active bundles appear automatically inside your Storefront Shopping Assistant with 1-click Add Bundle to Cart.
              </s-text>
            </s-stack>
          </s-banner>
        </s-box>
      ) : null}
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
          <s-box>
            <s-button
              icon="arrow-left"
              onClick={() =>
                requestLeave(() => {
                  setShowForm(false);
                  setEditingBundle(null);
                  setIsDirty(false);
                })
              }
            >
              Back to Bundles
            </s-button>
          </s-box>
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
            <s-section heading="Confirm Bundle Deletion">
              <s-stack direction="block" gap="base">
                <s-banner tone="warning">
                  Are you sure you want to delete &quot;{deletingBundle.title}&quot;? This action cannot be undone.
                </s-banner>
                <s-stack direction="inline" gap="base">
                  <s-button
                    variant="primary"
                    tone="critical"
                    disabled={deleting}
                    onClick={handleConfirmDelete}
                  >
                    {deleting ? "Deleting..." : "Yes, Delete Bundle"}
                  </s-button>
                  <s-button disabled={deleting} onClick={() => setDeletingBundle(null)}>
                    Cancel
                  </s-button>
                </s-stack>
              </s-stack>
            </s-section>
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

    </s-page>
  );
}
