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
    <s-section heading="Synced Products">
      <s-stack direction="block" gap="base">
        <s-text-field
          label="Search products"
          autocomplete="off"
          value={search}
          placeholder="Search by title, tag, or compatibility..."
          onInput={(e) => onSearchChange(e.currentTarget.value)}
          onChange={(e) => onSearchChange(e.currentTarget.value)}
        />

        {!products.length ? (
          <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
            <s-paragraph>
              {search.trim()
                ? "No products match your search."
                : 'No products synced yet. Click "Sync Products from Shopify" above to import your catalog.'}
            </s-paragraph>
          </s-box>
        ) : (
          <s-stack direction="block" gap="base">
            <s-table>
              <s-table-header-row>
                <s-table-header listSlot="primary">Product</s-table-header>
                <s-table-header>Price</s-table-header>
                <s-table-header>Tags</s-table-header>
                <s-table-header>Compatible With</s-table-header>
                <s-table-header>Action</s-table-header>
              </s-table-header-row>
              <s-table-body>
                {products.map((product) => (
                  <s-table-row key={product._id}>
                    <s-table-cell>
                      <s-stack direction="inline" gap="small-100" alignItems="center">
                        {product.imageUrl ? (
                          <s-thumbnail
                            src={product.imageUrl}
                            alt={product.title}
                            size="small-100"
                          />
                        ) : null}
                        <s-text fontWeight="semibold">{product.title}</s-text>
                      </s-stack>
                    </s-table-cell>
                    <s-table-cell>
                      {product.currency} {Number(product.price || 0).toFixed(2)}
                    </s-table-cell>
                    <s-table-cell>
                      {formatPreviewList(product.tags, 2)}
                    </s-table-cell>
                    <s-table-cell>
                      {formatPreviewList(product.compatibleWith, 2)}
                    </s-table-cell>
                    <s-table-cell>
                      <s-button variant="secondary" onClick={() => onEdit(product)}>
                        Edit
                      </s-button>
                    </s-table-cell>
                  </s-table-row>
                ))}
              </s-table-body>
            </s-table>

            <s-stack direction="inline" gap="base" alignItems="center" justifyContent="space-between">
              <s-text tone="subdued">
                Page {page} of {totalPages} ({total} products)
              </s-text>
              <s-stack direction="inline" gap="small-100">
                <s-button
                  disabled={page <= 1}
                  onClick={() => onPageChange(page - 1)}
                >
                  Previous
                </s-button>
                <s-button
                  disabled={page >= totalPages}
                  onClick={() => onPageChange(page + 1)}
                >
                  Next
                </s-button>
              </s-stack>
            </s-stack>
          </s-stack>
        )}
      </s-stack>
    </s-section>
  );
}
