export default function SummaryCards({ productCount, quizCount, activeQuizCount }) {
  return (
    <s-section heading="Store Overview">
      <s-grid gridTemplateColumns="repeat(3, 1fr)" gap="base">
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text tone="subdued">Synced Products</s-text>
              <s-badge tone={productCount > 0 ? "success" : "warning"}>
                {productCount > 0 ? "Ready" : "Needs Sync"}
              </s-badge>
            </s-stack>
            <s-heading>{productCount}</s-heading>
            <s-text tone="subdued">Products indexed for matching</s-text>
          </s-stack>
        </s-box>

        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text tone="subdued">Total Quizzes</s-text>
              <s-badge tone="info">Builder</s-badge>
            </s-stack>
            <s-heading>{quizCount}</s-heading>
            <s-text tone="subdued">Interactive discovery flows</s-text>
          </s-stack>
        </s-box>

        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text tone="subdued">Active Quizzes</s-text>
              <s-badge tone={activeQuizCount > 0 ? "success" : "neutral"}>
                {activeQuizCount > 0 ? "Live" : "Draft"}
              </s-badge>
            </s-stack>
            <s-heading>{activeQuizCount}</s-heading>
            <s-text tone="subdued">Published on storefront</s-text>
          </s-stack>
        </s-box>
      </s-grid>
    </s-section>
  );
}
