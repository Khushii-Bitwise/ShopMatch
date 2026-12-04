import { useCallback, useEffect, useState } from "react";
import ProductSyncHeader from "../components/Catalog/ProductSyncHeader";
import ProductListTable from "../components/Catalog/ProductListTable";
import ProductTagModal from "../components/Catalog/ProductTagModal";
import StatusBanner from "../components/Common/StatusBanner";

export default function Catalog({ api, onSyncFromShopify, syncing, syncResult }) {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState({ tone: "info", message: "" });

  const loadProducts = useCallback(async () => {
    try {
      const res = await api.getProducts({ page, limit: 25, search });
      setProducts(res.products || []);
      setTotal(res.total ?? res.count ?? 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
    }
  }, [api, page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [loadProducts, search]);

  useEffect(() => {
    if (!syncResult) return;
    if (syncResult.ok) {
      setBanner({
        tone: "success",
        message: `Synced ${syncResult.syncedCount ?? 0} products from Shopify!`,
      });
      setPage(1);
      loadProducts();
    } else if (syncResult.error) {
      setBanner({ tone: "critical", message: syncResult.error });
    }
  }, [syncResult, loadProducts]);

  function handleSearchChange(value) {
    setSearch(value);
    setPage(1);
  }

  function handleSync() {
    onSyncFromShopify();
  }

  async function handleSaveMetadata(productId, payload) {
    setSaving(true);
    try {
      await api.updateProductMetadata(productId, payload);
      setBanner({ tone: "success", message: "Product tags and compatibility updated!" });
      setEditingProduct(null);
      await loadProducts();
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <s-page heading="Catalog &amp; Compatibility Setup">
      <StatusBanner
        tone={banner.tone}
        message={banner.message}
        onDismiss={() => setBanner({ tone: "info", message: "" })}
      />
      <ProductSyncHeader count={total} syncing={syncing} onSync={handleSync} />
      {editingProduct ? (
        <ProductTagModal
          key={editingProduct._id}
          product={editingProduct}
          saving={saving}
          onSave={handleSaveMetadata}
          onCancel={() => setEditingProduct(null)}
        />
      ) : null}
      <ProductListTable
        products={products}
        page={page}
        totalPages={totalPages}
        total={total}
        search={search}
        onSearchChange={handleSearchChange}
        onPageChange={setPage}
        onEdit={setEditingProduct}
      />
    </s-page>
  );
}
