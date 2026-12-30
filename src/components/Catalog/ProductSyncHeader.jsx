import {
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  InlineStack,
  Text,
} from "@shopify/polaris";

export default function ProductSyncHeader({ count, syncing, onSync }) {
  return (
    <BlockStack gap="300">
      <Text variant="headingMd" as="h2" fontWeight="semibold">
        Shopify Product Sync
      </Text>
      <Card padding="400">
        <BlockStack gap="300">
          <InlineStack align="space-between" blockAlign="center" gap="300">
            <Text variant="bodyMd" tone="subdued">
              Keep your catalog updated for Match Score, Budget Filter, and Compatibility Checker.
            </Text>
            <Badge tone={count > 0 ? "info" : "warning"}>
              {count} products synced
            </Badge>
          </InlineStack>
          <Box>
            <Button variant="primary" loading={syncing} disabled={syncing} onClick={onSync}>
              {syncing ? "Syncing..." : "Sync Products from Shopify"}
            </Button>
          </Box>
        </BlockStack>
      </Card>
    </BlockStack>
  );
}
