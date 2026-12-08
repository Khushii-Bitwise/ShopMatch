import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router";
import ProductTagModal from "../components/Catalog/ProductTagModal";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";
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
    <s-page heading={product ? product.title : "Edit Product Matching Data"}>
      <PageActionButtons
        onNavigate={guardedNavigate}
        onRefresh={loadProduct}
        refreshing={loading}
      />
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
      <s-box>
        <s-button
          icon="arrow-left"
          onClick={() => guardedNavigate("/app/catalog")}
        >
          Back to Catalog
        </s-button>
      </s-box>

      {loading && !product ? (
        <s-section heading="Loading Product">
          <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
            <s-text tone="subdued">Loading product details...</s-text>
          </s-box>
        </s-section>
      ) : !product ? (
        <s-section heading="Product Not Found">
          <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
            <s-stack direction="block" gap="base">
              <s-paragraph>
                Could not find this product. Return to Catalog &amp; Sync to select a product.
              </s-paragraph>
              <s-box>
                <s-button variant="primary" onClick={() => onNavigate("/app/catalog")}>
                  Back to Catalog
                </s-button>
              </s-box>
            </s-stack>
          </s-box>
        </s-section>
      ) : (
        <>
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

          <s-section slot="aside" heading="Matching Data Guide">
            <s-stack direction="block" gap="base">
              <s-box>
                <s-stack direction="block" gap="small-100">
                  <s-text fontWeight="semibold">Product Tags</s-text>
                  <s-text tone="subdued">
                    Used by Product Match Score (#3) to match against quiz option tags.
                  </s-text>
                </s-stack>
              </s-box>

              <s-divider />

              <s-box>
                <s-stack direction="block" gap="small-100">
                  <s-text fontWeight="semibold">Compatible With</s-text>
                  <s-text tone="subdued">
                    Used by Compatibility Checker (#8) to filter products for a shopper&apos;s device or model (e.g. iPhone, Android, USB-C).
                  </s-text>
                </s-stack>
              </s-box>

              <s-divider />

              <s-box>
                <s-stack direction="block" gap="small-100">
                  <s-text fontWeight="semibold">Gift Occasions</s-text>
                  <s-text tone="subdued">
                    Used by Smart Gift Finder (#7) to recommend items for specific occasions (e.g. birthday, anniversary).
                  </s-text>
                </s-stack>
              </s-box>
            </s-stack>
          </s-section>
        </>
      )}
    </s-page>
  );
}
