import { useCallback, useEffect, useState } from "react";
import {
  BlockStack,
  Box,
  Button,
  InlineStack,
  Page,
  Text,
} from "@shopify/polaris";
import { ArrowLeftIcon, RefreshIcon } from "@shopify/polaris-icons";
import ProductSyncHeader from "../components/Catalog/ProductSyncHeader";
import ProductListTable from "../components/Catalog/ProductListTable";
import StatusBanner from "../components/Common/StatusBanner";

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
      const res = await api.getProducts({ page, limit: 10, search });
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
    <Page>
      <BlockStack gap="500">
        <Box paddingBlockEnd="200">
          <InlineStack align="space-between" blockAlign="center" gap="400" wrap>
            <InlineStack gap="300" blockAlign="center">
              <Button
                variant="tertiary"
                icon={ArrowLeftIcon}
                accessibilityLabel="Back to Dashboard"
                onClick={() => onNavigate?.("/app")}
              />
              <BlockStack gap="100">
                <Text variant="headingXl" as="h1" fontWeight="bold">
                  Catalog &amp; Sync
                </Text>
                <Text variant="bodyMd" tone="subdued">
                  Sync Shopify products and manage tags and compatibility rules.
                </Text>
              </BlockStack>
            </InlineStack>
            <Button
              variant="secondary"
              icon={RefreshIcon}
              loading={refreshing}
              onClick={loadProducts}
            >
              Refresh
            </Button>
          </InlineStack>
        </Box>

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
      </BlockStack>
    </Page>
  );
}
