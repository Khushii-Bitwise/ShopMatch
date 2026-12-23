export default function StorefrontPreview({ settings = {}, quiz = null }) {
  const buttonVariant = settings.accentTone === "secondary" ? "secondary" : "primary";
  const alignPosition = settings.launcherPosition === "bottom-left" ? "start" : "end";
  const borderRadius =
    settings.cornerStyle === "sharp"
      ? "none"
      : settings.cornerStyle === "pill"
        ? "large"
        : "base";

  const firstQuestion = quiz?.questions?.[0];

  return (
    <s-stack direction="block" gap="base">
      <s-section heading="Launcher Button Preview">
        <s-box padding="base" borderWidth="base" borderRadius={borderRadius} background="subdued">
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text fontWeight="semibold">Floating Launcher</s-text>
              <s-badge tone="neutral">{settings.launcherPosition || "bottom-right"}</s-badge>
            </s-stack>
            <s-text tone="subdued">
              Live preview of how the floating button appears on your storefront.
            </s-text>
            <s-stack direction="inline" justifyContent={alignPosition}>
              <s-button
                variant={buttonVariant}
                size={settings.buttonSize || "medium"}
                icon={settings.showButtonIcon !== false ? "search" : undefined}
              >
                {settings.buttonText || "Find Your Match"}
              </s-button>
            </s-stack>
          </s-stack>
        </s-box>
      </s-section>

      <s-section heading="Assistant Modal Preview">
        <s-stack direction="block" gap="base">

        {/* Assistant Header */}
        <s-box padding="base" borderWidth="base" borderRadius={borderRadius} background="subdued">
          <s-stack direction="block" gap="small-200">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-heading>{settings.headerTitle || "ShopMatch Assistant"}</s-heading>
              <s-badge tone="neutral">{settings.cornerStyle || "rounded"}</s-badge>
            </s-stack>
            {settings.showSubtitle !== false ? (
              <s-text tone="subdued">
                {quiz?.title || "Answer a few quick questions to find your best match."}
              </s-text>
            ) : null}
            {settings.showProgress !== false ? (
              <s-progress accessibilityLabel="Quiz progress" value={1} max={3} tone="neutral" />
            ) : null}
          </s-stack>
        </s-box>

        {/* Quiz Block */}
        <s-box padding="base" borderWidth="base" borderRadius={borderRadius}>
          <s-stack direction="block" gap="small-100">
            <s-text fontWeight="semibold">
              {firstQuestion?.prompt || "Which style do you prefer?"}
            </s-text>
            {(firstQuestion?.options || [{ label: "Option A" }, { label: "Option B" }])
              .slice(0, 3)
              .map((opt, idx) => (
                <s-box key={idx} padding="small-100" borderWidth="base" borderRadius={borderRadius}>
                  <s-text>{opt.label}</s-text>
                </s-box>
              ))}
          </s-stack>
        </s-box>

        {/* Product Recommendations Block */}
        <s-box padding="base" borderWidth="base" borderRadius={borderRadius}>
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text fontWeight="semibold">Recommended Products</s-text>
              <s-badge tone="neutral">95% Match</s-badge>
            </s-stack>
            <s-text tone="subdued">Top matched products appear here with Add to Cart.</s-text>
            <s-button variant={buttonVariant}>Add to Cart</s-button>
          </s-stack>
        </s-box>

        {/* Value Bundle Block */}
        <s-box padding="base" borderWidth="base" borderRadius={borderRadius}>
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text fontWeight="semibold">Recommended Bundle</s-text>
              <s-badge tone="neutral">Bundle Deal</s-badge>
            </s-stack>
            <s-text tone="subdued">Matched bundle offers appear here.</s-text>
            <s-button variant={buttonVariant}>Add Bundle to Cart</s-button>
          </s-stack>
        </s-box>
        </s-stack>
      </s-section>
    </s-stack>
  );
}
