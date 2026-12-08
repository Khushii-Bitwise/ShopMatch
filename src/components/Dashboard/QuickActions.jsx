import { useIsMobile } from "../../hooks/useIsMobile";

export default function QuickActions({
  productCount,
  quizCount,
  themeEmbedEnabled,
  themeEmbedUrl,
  onNavigate,
}) {
  const isMobile = useIsMobile();
  const step1Done = productCount > 0;
  const step2Done = quizCount > 0;
  const step3Done = Boolean(themeEmbedEnabled);
  const completedCount = [step1Done, step2Done, step3Done].filter(Boolean).length;

  return (
    <>
      {completedCount < 3 ? (
        <s-section heading="Launch Checklist">
          <s-stack direction="block" gap="base">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text tone="subdued">{completedCount} of 3 setup steps completed</s-text>
              <s-text fontWeight="semibold">{Math.round((completedCount / 3) * 100)}%</s-text>
            </s-stack>
            <s-progress
              accessibilityLabel="Setup progress"
              value={completedCount}
              max={3}
              tone="neutral"
            />
            {!step1Done ? (
              <s-box padding="base" borderWidth="base" borderRadius="base">
                <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
                  <s-stack direction="block" gap="small-100">
                    <s-text fontWeight="semibold">1. Sync Shopify Product Catalog</s-text>
                    <s-text tone="subdued">Import products, prices, and tags first.</s-text>
                  </s-stack>
                  <s-button variant="primary" icon="product" onClick={() => onNavigate("/app/catalog")}>
                    Sync Catalog
                  </s-button>
                </s-stack>
              </s-box>
            ) : !step2Done ? (
              <s-box padding="base" borderWidth="base" borderRadius="base">
                <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
                  <s-stack direction="block" gap="small-100">
                    <s-text fontWeight="semibold">2. Build Your First Quiz</s-text>
                    <s-text tone="subdued">Create a Product, Gift, or Compatibility quiz.</s-text>
                  </s-stack>
                  <s-button variant="primary" icon="plus-circle" onClick={() => onNavigate("/app/quizzes")}>
                    Create Quiz
                  </s-button>
                </s-stack>
              </s-box>
            ) : (
              <s-box padding="base" borderWidth="base" borderRadius="base">
                <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
                  <s-stack direction="block" gap="small-100">
                    <s-text fontWeight="semibold">3. Enable ShopMatch on Storefront</s-text>
                    <s-text tone="subdued">Turn on the App Embed toggle and click Save in Theme Editor.</s-text>
                  </s-stack>
                  <s-button
                    variant="primary"
                    icon="theme"
                    href={themeEmbedUrl || undefined}
                    target="_blank"
                    disabled={!themeEmbedUrl}
                  >
                    Enable in Theme
                  </s-button>
                </s-stack>
              </s-box>
            )}
          </s-stack>
        </s-section>
      ) : null}

      <s-section heading="Quick Workspace">
        <s-grid gridTemplateColumns={isMobile ? "1fr" : "1fr 1fr"} gap="base">
          <s-box padding="base" borderWidth="base" borderRadius="base">
            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" gap="small-100" alignItems="center">
                <s-icon type="product" tone="subdued" />
                <s-heading>Catalog &amp; Matching Data</s-heading>
              </s-stack>
              <s-text tone="subdued">
                Sync Shopify products and manage Tags, Compatibility, and Gift Occasions.
              </s-text>
              <s-box>
                <s-button variant="secondary" onClick={() => onNavigate("/app/catalog")}>
                  Open Catalog
                </s-button>
              </s-box>
            </s-stack>
          </s-box>

          <s-box padding="base" borderWidth="base" borderRadius="base">
            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" gap="small-100" alignItems="center">
                <s-icon type="question-circle" tone="subdued" />
                <s-heading>Interactive Quiz Builder</s-heading>
              </s-stack>
              <s-text tone="subdued">
                Create guided quizzes with branching, budget filters, and compatibility checks.
              </s-text>
              <s-box>
                <s-button variant="secondary" onClick={() => onNavigate("/app/quizzes")}>
                  Open Quiz Builder
                </s-button>
              </s-box>
            </s-stack>
          </s-box>

          <s-box padding="base" borderWidth="base" borderRadius="base">
            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" gap="small-100" alignItems="center">
                <s-icon type="package" tone="subdued" />
                <s-heading>Bundle Builder</s-heading>
              </s-stack>
              <s-text tone="subdued">
                Combine products with automatic cart discounts and budget-matched recommendations.
              </s-text>
              <s-box>
                <s-button variant="secondary" onClick={() => onNavigate("/app/bundles")}>
                  Open Bundle Builder
                </s-button>
              </s-box>
            </s-stack>
          </s-box>

          <s-box padding="base" borderWidth="base" borderRadius="base">
            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" gap="small-100" alignItems="center">
                <s-icon type="view" tone="subdued" />
                <s-heading>Assistant Preview</s-heading>
              </s-stack>
              <s-text tone="subdued">
                Test live Match Scores, match reasons, and side-by-side comparison before publishing.
              </s-text>
              <s-box>
                <s-button variant="secondary" onClick={() => onNavigate("/app/preview")}>
                  Open Preview
                </s-button>
              </s-box>
            </s-stack>
          </s-box>
        </s-grid>
      </s-section>
    </>
  );
}
