export default function QuickActions({ productCount, quizCount, onNavigate }) {
  return (
    <s-section heading="Setup Checklist">
      <s-stack direction="block" gap="base">
        <s-box padding="base" borderWidth="base" borderRadius="base">
          <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" gap="small-100" alignItems="center">
                <s-text fontWeight="semibold">1. Sync Shopify Product Catalog</s-text>
                <s-badge tone={productCount > 0 ? "success" : "warning"}>
                  {productCount > 0 ? "Completed" : "Pending"}
                </s-badge>
              </s-stack>
              <s-text tone="subdued">
                Import your store products and add tags or compatibility rules.
              </s-text>
            </s-stack>
            <s-button
              variant={productCount > 0 ? "secondary" : "primary"}
              onClick={() => onNavigate("/app/catalog")}
            >
              Open Catalog &amp; Sync
            </s-button>
          </s-stack>
        </s-box>

        <s-box padding="base" borderWidth="base" borderRadius="base">
          <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" gap="small-100" alignItems="center">
                <s-text fontWeight="semibold">2. Create Your First Interactive Quiz</s-text>
                <s-badge tone={quizCount > 0 ? "success" : "info"}>
                  {quizCount > 0 ? "Completed" : "Next Step"}
                </s-badge>
              </s-stack>
              <s-text tone="subdued">
                Build conditional questions to guide shoppers to the right products.
              </s-text>
            </s-stack>
            <s-button
              variant={productCount > 0 && quizCount === 0 ? "primary" : "secondary"}
              onClick={() => onNavigate("/app/quizzes")}
            >
              Open Quiz Builder
            </s-button>
          </s-stack>
        </s-box>
      </s-stack>
    </s-section>
  );
}
