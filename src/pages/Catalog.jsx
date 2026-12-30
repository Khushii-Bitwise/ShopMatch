import { useCallback, useEffect, useState } from "react";
import ProductSyncHeader from "../components/Catalog/ProductSyncHeader";
import ProductListTable from "../components/Catalog/ProductListTable";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";

export default function Catalog({ api, onNavigate, onSyncFromShopify, syncing, syncResult }) {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [banner, setBanner] = useState({ tone: "info", message: "" });

  const loadProducts = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await api.getProducts({ page, limit: 25, search });
      setProducts(res.products || []);
      setTotal(res.total ?? res.count ?? 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
    } finally {
      setRefreshing(false);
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

  return (
    <s-page heading="Catalog &amp; Compatibility Setup">
      <s-box paddingBlockEnd="base">
        <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
          <s-stack direction="inline" alignItems="center" gap="small">
            <s-button
              variant="tertiary"
              icon="arrow-left"
              accessibilityLabel="Back to Dashboard"
              onClick={() => onNavigate?.("/app")}
            />
            <s-stack direction="block" gap="small-100">
              <s-heading>Catalog &amp; Sync</s-heading>
              <s-text tone="subdued">Sync Shopify products and manage tags and compatibility rules.</s-text>
            </s-stack>
          </s-stack>
          <s-button variant="primary" icon="refresh" loading={refreshing} onClick={loadProducts}>
            Refresh
          </s-button>
        </s-stack>
      </s-box>
      <StatusBanner
        tone={banner.tone}
        message={banner.message}
        onDismiss={() => setBanner({ tone: "info", message: "" })}
      />
      <ProductSyncHeader count={total} syncing={syncing} onSync={handleSync} />
      <ProductListTable
        products={products}
        page={page}
        totalPages={totalPages}
        total={total}
        search={search}
        onSearchChange={handleSearchChange}
        onPageChange={setPage}
        onEdit={(product) => onNavigate(`/app/catalog/${product._id}`)}
      />
    </s-page>
  );
}
