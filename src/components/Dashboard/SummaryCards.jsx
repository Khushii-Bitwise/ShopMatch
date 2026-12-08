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
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text fontWeight="semibold" tone="subdued">Synced Catalog</s-text>
              <s-badge tone="info">Indexed</s-badge>
            </s-stack>
            <s-heading fontSize="large">{productCount}</s-heading>
            <s-text tone="subdued">Products ready for matching</s-text>
          </s-stack>
        </s-box>

        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text fontWeight="semibold" tone="subdued">Quizzes</s-text>
              <s-badge tone={activeQuizCount > 0 ? "success" : "neutral"}>
                {activeQuizCount} Active
              </s-badge>
            </s-stack>
            <s-heading fontSize="large">{quizCount}</s-heading>
            <s-text tone="subdued">Finder, Gift &amp; Compatibility</s-text>
          </s-stack>
        </s-box>

        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text fontWeight="semibold" tone="subdued">Value Bundles</s-text>
              <s-badge tone={activeBundleCount > 0 ? "success" : "neutral"}>
                {activeBundleCount} Active
              </s-badge>
            </s-stack>
            <s-heading fontSize="large">{bundleCount}</s-heading>
            <s-text tone="subdued">Discounted product sets</s-text>
          </s-stack>
        </s-box>

        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text fontWeight="semibold" tone="subdued">Storefront</s-text>
              <s-badge tone={themeEmbedEnabled ? "success" : "warning"}>
                {themeEmbedEnabled ? "Live" : "Off"}
              </s-badge>
            </s-stack>
            <s-heading fontSize="large">{themeEmbedEnabled ? "Active" : "Paused"}</s-heading>
            <s-text tone="subdued">Theme App Embed</s-text>
          </s-stack>
        </s-box>
      </s-grid>
    </s-section>
  );
}
