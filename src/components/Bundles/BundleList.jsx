import {
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  IndexTable,
  InlineStack,
  Text,
} from "@shopify/polaris";

export default function BundleList({ bundles, onEdit, onDelete, onCreateNew }) {
  return (
    <BlockStack gap="300">
      <Text variant="headingMd" as="h2" fontWeight="semibold">
        Your Bundles
      </Text>
      <Card padding="400">
        {!bundles.length ? (
          <Box
            padding="400"
            background="bg-surface-secondary"
            borderRadius="200"
          >
            <BlockStack gap="300">
              <Text variant="bodyMd" tone="subdued">
                No bundles created yet. Combine 2 or more catalog products with a bundle discount so ShopMatch can recommend them within shoppers&apos; budgets.
              </Text>
              <Box>
                <Button variant="primary" onClick={onCreateNew}>
                  Create First Bundle
                </Button>
              </Box>
            </BlockStack>
          </Box>
        ) : (
          <IndexTable
            resourceName={{ singular: "bundle", plural: "bundles" }}
            itemCount={bundles.length}
            selectable={false}
            headings={[
              { title: "Bundle" },
              { title: "Products" },
              { title: "Bundle Price" },
              { title: "Savings" },
              { title: "Status" },
              { title: "Actions" },
            ]}
          >
            {bundles.map((bundle, index) => (
              <IndexTable.Row id={bundle._id} key={bundle._id} position={index}>
                <IndexTable.Cell>
                  <Text variant="bodyMd" fontWeight="semibold">
                    {bundle.title}
                  </Text>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <Text variant="bodyMd">
                    {(bundle.products || []).length} items
                  </Text>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <Text variant="bodyMd" fontWeight="semibold">
                    {bundle.currency} {Number(bundle.bundlePrice || 0).toFixed(2)}
                  </Text>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  {bundle.savings > 0 ? (
                    <Badge tone="success">
                      Save {bundle.currency} {Number(bundle.savings).toFixed(2)}
                    </Badge>
                  ) : (
                    <Text variant="bodySm" tone="subdued">
                      —
                    </Text>
                  )}
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <Badge tone={bundle.isActive ? "success" : "attention"}>
                    {bundle.isActive ? "Active" : "Draft"}
                  </Badge>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <InlineStack gap="200" wrap={false}>
                    <Button size="slim" onClick={() => onEdit(bundle)}>
                      Edit
                    </Button>
                    <Button
                      size="slim"
                      tone="critical"
                      variant="secondary"
                      onClick={() => onDelete(bundle)}
                    >
                      Delete
                    </Button>
                  </InlineStack>
                </IndexTable.Cell>
              </IndexTable.Row>
            ))}
          </IndexTable>
        )}
      </Card>
    </BlockStack>
  );
}
