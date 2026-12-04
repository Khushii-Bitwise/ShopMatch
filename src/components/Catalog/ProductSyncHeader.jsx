export default function ProductSyncHeader({ count, syncing, onSync }) {
  return (
    <s-section heading="Shopify Product Sync">
      <s-stack direction="block" gap="base">
        <s-paragraph>
          Total synced products: <s-text type="strong">{count}</s-text>. Sync products so Match Score, Budget Filter, and Compatibility Checker have up-to-date catalog data.
        </s-paragraph>
        <s-box>
          <s-button variant="primary" disabled={syncing} onClick={onSync}>
            {syncing ? "Syncing..." : "Sync Products from Shopify"}
          </s-button>
        </s-box>
      </s-stack>
    </s-section>
  );
}
