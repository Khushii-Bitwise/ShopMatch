export default function ModuleOverview({ quizzes = [], themeEmbedUrl = "", onNavigate }) {
  const total = quizzes.length || 1;
  const finderCount = quizzes.filter((q) => q.type === "product_finder").length;
  const giftCount = quizzes.filter((q) => q.type === "gift_finder").length;
  const compatCount = quizzes.filter((q) => q.type === "compatibility").length;

  return (
    <>
      <s-section slot="aside" heading="ShopMatch Engine">
        <s-stack direction="block" gap="base">
          <s-paragraph>
            Turn undecided visitors into paying customers with guided product discovery and bundles.
          </s-paragraph>

          <s-divider />

          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text>Catalog Sync &amp; Tags</s-text>
              <s-badge tone="success">Active</s-badge>
            </s-stack>
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text>Interactive Quiz Builder</s-text>
              <s-badge tone="success">Active</s-badge>
            </s-stack>
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text>Product Match Score</s-text>
              <s-badge tone="success">Active</s-badge>
            </s-stack>
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text>Smart Shopping Assistant</s-text>
              <s-badge tone="success">Active</s-badge>
            </s-stack>
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text>Smart Product Comparison</s-text>
              <s-badge tone="success">Active</s-badge>
            </s-stack>
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text>Bundle Builder</s-text>
              <s-badge tone="success">Active</s-badge>
            </s-stack>
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text tone="subdued">Marketing Landing Pages</s-text>
              <s-text tone="subdued">Planned</s-text>
            </s-stack>
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text tone="subdued">Conversion Analytics</s-text>
              <s-text tone="subdued">Planned</s-text>
            </s-stack>
          </s-stack>

          <s-divider />

          <s-stack direction="block" gap="small-100">
            <s-button
              variant="secondary"
              icon="view"
              onClick={() => onNavigate("/app/preview")}
            >
              Open Assistant Preview
            </s-button>
            {themeEmbedUrl ? (
              <s-button
                variant="tertiary"
                icon="theme"
                href={themeEmbedUrl}
                target="_blank"
              >
                Customize Storefront Widget
              </s-button>
            ) : null}
          </s-stack>
        </s-stack>
      </s-section>

      {quizzes.length > 0 ? (
        <s-section slot="aside" heading="Quiz Mix">
          <s-stack direction="block" gap="base">
            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" justifyContent="space-between">
                <s-text tone="subdued">Product Finder</s-text>
                <s-text fontWeight="semibold">{finderCount}</s-text>
              </s-stack>
              <s-progress accessibilityLabel="Product Finder quizzes" value={finderCount} max={total} tone="neutral" />
            </s-stack>

            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" justifyContent="space-between">
                <s-text tone="subdued">Smart Gift Finder</s-text>
                <s-text fontWeight="semibold">{giftCount}</s-text>
              </s-stack>
              <s-progress accessibilityLabel="Gift Finder quizzes" value={giftCount} max={total} tone="neutral" />
            </s-stack>

            <s-stack direction="block" gap="small-100">
              <s-stack direction="inline" justifyContent="space-between">
                <s-text tone="subdued">Compatibility Checker</s-text>
                <s-text fontWeight="semibold">{compatCount}</s-text>
              </s-stack>
              <s-progress accessibilityLabel="Compatibility quizzes" value={compatCount} max={total} tone="neutral" />
            </s-stack>
          </s-stack>
        </s-section>
      ) : null}
    </>
  );
}
