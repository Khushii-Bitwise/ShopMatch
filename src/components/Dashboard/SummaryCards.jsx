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
    <s-grid gridTemplateColumns={isMobile ? "1fr" : "repeat(4, 1fr)"} gap="base">

      {/* Card 1: Synced Catalog */}
      <s-box padding="base" borderWidth="base" borderRadius="base" background="base">
        <s-stack direction="block" gap="small">
          <s-stack direction="inline" gap="small" alignItems="center">
            <s-icon type="product" tone="subdued" />
            <s-text tone="subdued" variant="bodyMd">Synced Catalog</s-text>
          </s-stack>

          <s-heading>{productCount}</s-heading>

          <s-stack direction="inline" gap="small-200" alignItems="center">
            <s-badge tone="neutral">Indexed</s-badge>
            <s-text tone="subdued" variant="bodySm">Products ready for matching</s-text>
          </s-stack>
        </s-stack>
      </s-box>

      {/* Card 2: Quizzes */}
      <s-box padding="base" borderWidth="base" borderRadius="base" background="base">
        <s-stack direction="block" gap="small">
          <s-stack direction="inline" gap="small" alignItems="center">
            <s-icon type="question-circle" tone="subdued" />
            <s-text tone="subdued" variant="bodyMd">Quizzes</s-text>
          </s-stack>

          <s-heading>{quizCount}</s-heading>

          <s-stack direction="inline" gap="small-200" alignItems="center">
            <s-badge tone="neutral">
              {activeQuizCount > 0 ? `${activeQuizCount} Active` : "Inactive"}
            </s-badge>
            <s-text tone="subdued" variant="bodySm">Finder, Gift &amp; Compatibility</s-text>
          </s-stack>
        </s-stack>
      </s-box>

      {/* Card 3: Value Bundles */}
      <s-box padding="base" borderWidth="base" borderRadius="base" background="base">
        <s-stack direction="block" gap="small">
          <s-stack direction="inline" gap="small" alignItems="center">
            <s-icon type="product" tone="subdued" />
            <s-text tone="subdued" variant="bodyMd">Value Bundles</s-text>
          </s-stack>

          <s-heading>{bundleCount}</s-heading>

          <s-stack direction="inline" gap="small-200" alignItems="center">
            <s-badge tone="neutral">
              {activeBundleCount > 0 ? `${activeBundleCount} Active` : "Inactive"}
            </s-badge>
            <s-text tone="subdued" variant="bodySm">Discounted product sets</s-text>
          </s-stack>
        </s-stack>
      </s-box>

      {/* Card 4: Storefront */}
      <s-box padding="base" borderWidth="base" borderRadius="base" background="base">
        <s-stack direction="block" gap="small">
          <s-stack direction="inline" gap="small" alignItems="center">
            <s-icon type="store" tone="subdued" />
            <s-text tone="subdued" variant="bodyMd">Storefront</s-text>
          </s-stack>

          <s-heading>{themeEmbedEnabled ? "Active" : "Paused"}</s-heading>

          <s-stack direction="inline" gap="small-200" alignItems="center">
            <s-badge tone="neutral">
              {themeEmbedEnabled ? "Live" : "Off"}
            </s-badge>
            <s-text tone="subdued" variant="bodySm">Theme App Embed</s-text>
          </s-stack>
        </s-stack>
      </s-box>

    </s-grid>
  );
}