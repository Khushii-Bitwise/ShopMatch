import { useIsMobile } from "../../hooks/useIsMobile";

export default function BundleList({ bundles, onEdit, onDelete, onCreateNew }) {
  const isMobile = useIsMobile();

  return (
    <s-section heading="Your Bundles">
      {!bundles.length ? (
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="base">
            <s-paragraph>
              No bundles created yet. Combine 2 or more catalog products with a bundle discount so ShopMatch can recommend them within shoppers&apos; budgets.
            </s-paragraph>
            <s-box>
              <s-button variant="primary" onClick={onCreateNew}>
                Create First Bundle
              </s-button>
            </s-box>
          </s-stack>
        </s-box>
      ) : isMobile ? (
        <s-stack direction="block" gap="base">
          {bundles.map((bundle) => (
            <s-box key={bundle._id} padding="base" borderWidth="base" borderRadius="base" background="subdued">
              <s-stack direction="block" gap="small-100">
                <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="small-100">
                  <s-text fontWeight="semibold">{bundle.title}</s-text>
                  <s-badge tone={bundle.isActive ? "success" : "neutral"}>
                    {bundle.isActive ? "Active" : "Draft"}
                  </s-badge>
                </s-stack>

                <s-text tone="subdued">
                  {(bundle.products || []).map((p) => p.title).join(" + ") || "0 products"}
                </s-text>

                <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="small-100">
                  <s-text fontWeight="semibold">
                    {bundle.currency} {Number(bundle.bundlePrice || 0).toFixed(2)}
                  </s-text>
                  {bundle.savings > 0 ? (
                    <s-badge tone="success">
                      Save {bundle.currency} {Number(bundle.savings).toFixed(2)}
                    </s-badge>
                  ) : null}
                </s-stack>

                <s-divider />

                <s-stack direction="inline" gap="small-100">
                  <s-button variant="secondary" onClick={() => onEdit(bundle)}>
                    Edit
                  </s-button>
                  <s-button tone="critical" onClick={() => onDelete(bundle)}>
                    Delete
                  </s-button>
                </s-stack>
              </s-stack>
            </s-box>
          ))}
        </s-stack>
      ) : (
        <s-table>
          <s-table-header-row>
            <s-table-header listSlot="primary">Bundle</s-table-header>
            <s-table-header>Products</s-table-header>
            <s-table-header>Bundle Price</s-table-header>
            <s-table-header>Status</s-table-header>
            <s-table-header>Actions</s-table-header>
          </s-table-header-row>
          <s-table-body>
            {bundles.map((bundle) => (
              <s-table-row key={bundle._id}>
                <s-table-cell>
                  <s-text fontWeight="semibold">{bundle.title}</s-text>
                </s-table-cell>
                <s-table-cell>
                  {(bundle.products || []).length} items
                </s-table-cell>
                <s-table-cell>
                  <s-stack direction="inline" gap="small-100" alignItems="center">
                    <s-text fontWeight="semibold">
                      {bundle.currency} {Number(bundle.bundlePrice || 0).toFixed(2)}
                    </s-text>
                    {bundle.savings > 0 ? (
                      <s-badge tone="success">
                        Save {bundle.currency} {Number(bundle.savings).toFixed(2)}
                      </s-badge>
                    ) : null}
                  </s-stack>
                </s-table-cell>
                <s-table-cell>
                  <s-badge tone={bundle.isActive ? "success" : "neutral"}>
                    {bundle.isActive ? "Active" : "Draft"}
                  </s-badge>
                </s-table-cell>
                <s-table-cell>
                  <s-stack direction="inline" gap="small-100">
                    <s-button variant="secondary" onClick={() => onEdit(bundle)}>
                      Edit
                    </s-button>
                    <s-button tone="critical" onClick={() => onDelete(bundle)}>
                      Delete
                    </s-button>
                  </s-stack>
                </s-table-cell>
              </s-table-row>
            ))}
          </s-table-body>
        </s-table>
      )}
    </s-section>
  );
}
