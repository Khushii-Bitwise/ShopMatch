import { useIsMobile } from "../../hooks/useIsMobile";

export default function SummaryCards({
  productCount,
  quizCount,
  activeQuizCount,
  bundleCount = 0,
  activeBundleCount = 0,
  themeEmbedEnabled = false,
}) {
  const isMobile = useIsMobile();

  return (
    <s-section heading="Store Overview">
      <s-grid gridTemplateColumns={isMobile ? "1fr" : "repeat(4, 1fr)"} gap="base">

        {/* Card 1: Synced Catalog */}
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="base">
            <s-icon type="product" tone="info" />

            <s-grid gridTemplateColumns="1fr auto" gap="base" alignItems="start">
              <s-text fontWeight="semibold" variant="headingSm">Synced Catalog</s-text>
              <s-badge tone="info">Indexed</s-badge>
            </s-grid>

            <s-stack direction="block" gap="small-200">
              <s-heading>{productCount}</s-heading>
              <s-text tone="subdued" variant="bodySm">Products ready for matching</s-text>
            </s-stack>
          </s-stack>
        </s-box>

        {/* Card 2: Quizzes */}
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="base">
            <s-icon type="question-circle" tone="info" />

            <s-grid gridTemplateColumns="1fr auto" gap="base" alignItems="start">
              <s-text fontWeight="semibold" variant="headingSm">Quizzes</s-text>
              <s-badge tone={activeQuizCount > 0 ? "success" : "neutral"}>
                {activeQuizCount} Active
              </s-badge>
            </s-grid>

            <s-stack direction="block" gap="small-200">
              <s-heading>{quizCount}</s-heading>
              <s-text tone="subdued" variant="bodySm">Finder, Gift &amp; Compatibility</s-text>
            </s-stack>
          </s-stack>
        </s-box>

        {/* Card 3: Value Bundles */}
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="base">
            {/* Changed icon to "product" as "bundle" is not a valid Polaris icon */}
            <s-icon type="product" tone="info" />

            <s-grid gridTemplateColumns="1fr auto" gap="base" alignItems="start">
              <s-text fontWeight="semibold" variant="headingSm">Value Bundles</s-text>
              <s-badge tone={activeBundleCount > 0 ? "success" : "neutral"}>
                {activeBundleCount} Active
              </s-badge>
            </s-grid>

            <s-stack direction="block" gap="small-200">
              <s-heading>{bundleCount}</s-heading>
              <s-text tone="subdued" variant="bodySm">Discounted product sets</s-text>
            </s-stack>
          </s-stack>
        </s-box>

        {/* Card 4: Storefront */}
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="base">
            <s-icon type="store" tone="info" />

            <s-grid gridTemplateColumns="1fr auto" gap="base" alignItems="start">
              <s-text fontWeight="semibold" variant="headingSm">Storefront</s-text>
              <s-badge tone={themeEmbedEnabled ? "success" : "warning"}>
                {themeEmbedEnabled ? "Live" : "Off"}
              </s-badge>
            </s-grid>

            <s-stack direction="block" gap="small-200">
              <s-heading>{themeEmbedEnabled ? "Active" : "Paused"}</s-heading>
              <s-text tone="subdued" variant="bodySm">Theme App Embed</s-text>
            </s-stack>
          </s-stack>
        </s-box>

      </s-grid>
    </s-section>
  );
}