export default function ProductSyncHeader({ count, syncing, onSync }) {
  return (
    <s-section heading="Shopify Product Sync">
      <s-stack direction="block" gap="base">
        <s-stack direction="inline" gap="small-100" alignItems="center">
          <s-badge tone={count > 0 ? "success" : "warning"}>
            {count} products synced
          </s-badge>
          <s-text tone="subdued">
            Keep your catalog updated for Match Score, Budget Filter, and Compatibility Checker.
          </s-text>
        </s-stack>
        <s-box>
          <s-button variant="primary" disabled={syncing} onClick={onSync}>
            {syncing ? "Syncing..." : "Sync Products from Shopify"}
          </s-button>
        </s-box>
      </s-stack>
    </s-section>
  );
}
