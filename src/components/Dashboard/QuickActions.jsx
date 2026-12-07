export default function QuickActions({ productCount, quizCount, themeEmbedEnabled, themeEmbedUrl, onNavigate }) {
  const step1Done = productCount > 0;
  const step2Done = quizCount > 0;
  const step3Done = Boolean(themeEmbedEnabled);
  const completedCount = [step1Done, step2Done, step3Done].filter(Boolean).length;

  return (
    <s-section heading="Storefront Launch Checklist">
      <s-stack direction="block" gap="base">
        <s-stack direction="block" gap="small-100">
          <s-stack direction="inline" justifyContent="space-between" alignItems="center">
            <s-text tone="subdued">
              {completedCount} of 3 steps completed
            </s-text>
            <s-text fontWeight="semibold">
              {Math.round((completedCount / 3) * 100)}%
            </s-text>
          </s-stack>
          <s-progress
            accessibilityLabel="Setup progress"
            value={completedCount}
            max={3}
            tone="neutral"
          />
        </s-stack>

        <s-box padding="base" borderWidth="base" borderRadius="base">
          <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" gap="small-100" alignItems="center">
                <s-icon type={step1Done ? "check-circle" : "product"} tone="subdued" />
                <s-text fontWeight="semibold">1. Sync Shopify Product Catalog</s-text>
                {step1Done ? <s-badge tone="neutral">Done</s-badge> : null}
              </s-stack>
              <s-text tone="subdued">
                Import products, prices, and tags for accurate Match Scores and Compatibility checks.
              </s-text>
            </s-stack>
            <s-button
              variant={step1Done ? "secondary" : "primary"}
              icon="product"
              onClick={() => onNavigate("/app/catalog")}
            >
              Open Catalog
            </s-button>
          </s-stack>
        </s-box>

        <s-box padding="base" borderWidth="base" borderRadius="base">
          <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" gap="small-100" alignItems="center">
                <s-icon type={step2Done ? "check-circle" : "question-circle"} tone="subdued" />
                <s-text fontWeight="semibold">2. Build Your Interactive Quiz</s-text>
                {step2Done ? <s-badge tone="neutral">Done</s-badge> : null}
              </s-stack>
              <s-text tone="subdued">
                Create questions, budget ranges, and branching logic without coding.
              </s-text>
            </s-stack>
            <s-button
              variant={step1Done && !step2Done ? "primary" : "secondary"}
              icon="plus-circle"
              onClick={() => onNavigate("/app/quizzes")}
            >
              Open Quiz Builder
            </s-button>
          </s-stack>
        </s-box>

        <s-box padding="base" borderWidth="base" borderRadius="base">
          <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" gap="small-100" alignItems="center">
                <s-icon type={step3Done ? "check-circle" : "theme"} tone="subdued" />
                <s-text fontWeight="semibold">3. Enable ShopMatch on Storefront</s-text>
                {step3Done ? <s-badge tone="neutral">Done</s-badge> : null}
              </s-stack>
              <s-text tone="subdued">
                Turn on the ShopMatch toggle in Theme App Embeds and click Save to go live.
              </s-text>
            </s-stack>
            <s-button
              variant={step2Done && !step3Done ? "primary" : "secondary"}
              icon="theme"
              href={themeEmbedUrl || undefined}
              target="_blank"
              disabled={!themeEmbedUrl}
            >
              {step3Done ? "Theme Enabled" : "Enable in Theme"}
            </s-button>
          </s-stack>
        </s-box>
      </s-stack>
    </s-section>
  );
}
