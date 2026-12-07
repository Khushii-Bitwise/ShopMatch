import { useIsMobile } from "../../hooks/useIsMobile";

export default function SummaryCards({ productCount, quizCount, activeQuizCount }) {
  const isMobile = useIsMobile();

  return (
    <s-section heading="Performance &amp; Catalog Overview">
      <s-grid gridTemplateColumns={isMobile ? "1fr" : "repeat(3, 1fr)"} gap="base">
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text fontWeight="semibold" tone="subdued">Synced Products</s-text>
              <s-icon type="product" tone="subdued" />
            </s-stack>
            <s-heading fontSize="large">{productCount}</s-heading>
            <s-text tone="subdued">Indexed for Match Score &amp; Budget</s-text>
          </s-stack>
        </s-box>

        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text fontWeight="semibold" tone="subdued">Total Quizzes</s-text>
              <s-icon type="question-circle" tone="subdued" />
            </s-stack>
            <s-heading fontSize="large">{quizCount}</s-heading>
            <s-text tone="subdued">Product, Gift &amp; Compatibility flows</s-text>
          </s-stack>
        </s-box>

        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text fontWeight="semibold" tone="subdued">Active on Store</s-text>
              <s-icon type="store-online" tone="subdued" />
            </s-stack>
            <s-heading fontSize="large">{activeQuizCount}</s-heading>
            <s-text tone="subdued">Visible in Storefront Assistant</s-text>
          </s-stack>
        </s-box>
      </s-grid>
    </s-section>
  );
}
