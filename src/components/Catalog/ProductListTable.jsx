import {
  BlockStack,
  Box,
  Button,
  Card,
  IndexTable,
  InlineStack,
  Pagination,
  Text,
  TextField,
  Thumbnail,
} from "@shopify/polaris";

function formatPreviewList(items = [], max = 2) {
  if (!Array.isArray(items) || items.length === 0) return "—";
  if (items.length <= max) return items.join(", ");
  return `${items.slice(0, max).join(", ")} +${items.length - max}`;
}

export default function ProductListTable({
  products,
  page,
  totalPages,
  total,
  search,
  onSearchChange,
  onPageChange,
  onEdit,
}) {
  return (
    <BlockStack gap="300">
      <Text variant="headingMd" as="h2" fontWeight="semibold">
        Synced Products
      </Text>
      <Card padding="400">
        <BlockStack gap="300">
          <TextField
            label="Search products"
            labelHidden
            autoComplete="off"
            value={search}
            placeholder="Search by title, tag, or compatibility..."
            onChange={onSearchChange}
          />

          {!products.length ? (
            <Box
              padding="400"
              background="bg-surface-secondary"
              borderRadius="200"
            >
              <Text variant="bodyMd" tone="subdued">
                {search.trim()
                  ? "No products match your search."
                  : 'No products synced yet. Click "Sync Products from Shopify" above to import your catalog.'}
              </Text>
            </Box>
          ) : (
            <BlockStack gap="300">
              <IndexTable
                resourceName={{ singular: "product", plural: "products" }}
                itemCount={products.length}
                selectable={false}
                headings={[
                  { title: "Product" },
                  { title: "Price" },
                  { title: "Tags" },
                  { title: "Compatible With" },
                  { title: "Action" },
                ]}
              >
                {products.map((product, index) => (
                  <IndexTable.Row id={product._id} key={product._id} position={index}>
                    <IndexTable.Cell>
                      <InlineStack gap="300" blockAlign="center" wrap={false}>
                        {product.imageUrl ? (
                          <Thumbnail
                            source={product.imageUrl}
                            alt={product.title}
                            size="small"
                          />
                        ) : null}
                        <Text variant="bodyMd" fontWeight="semibold">
                          {product.title}
                        </Text>
                      </InlineStack>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Text variant="bodyMd">
                        {product.currency} {Number(product.price || 0).toFixed(2)}
                      </Text>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Text variant="bodySm" tone="subdued">
                        {formatPreviewList(product.tags, 2)}
                      </Text>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Text variant="bodySm" tone="subdued">
                        {formatPreviewList(product.compatibleWith, 2)}
                      </Text>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Button size="slim" onClick={() => onEdit(product)}>
                        Edit
                      </Button>
                    </IndexTable.Cell>
                  </IndexTable.Row>
                ))}
              </IndexTable>

              <InlineStack align="center">
                <Pagination
                  hasPrevious={page > 1}
                  onPrevious={() => onPageChange(page - 1)}
                  hasNext={page < totalPages}
                  onNext={() => onPageChange(page + 1)}
                  label={`Page ${page} of ${totalPages} (${total} products)`}
                />
              </InlineStack>
            </BlockStack>
          )}
        </BlockStack>
      </Card>
    </BlockStack>
  );
}
