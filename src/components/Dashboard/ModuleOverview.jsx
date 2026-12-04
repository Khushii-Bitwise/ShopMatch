export default function ModuleOverview() {
  return (
    <s-section slot="aside" heading="ShopMatch Engine">
      <s-stack direction="block" gap="base">
        <s-paragraph>
          Turn undecided visitors into buyers with guided product discovery.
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
            <s-badge tone="info">Upcoming</s-badge>
          </s-stack>
          <s-stack direction="inline" justifyContent="space-between" alignItems="center">
            <s-text>Smart Shopping Assistant</s-text>
            <s-badge tone="info">Upcoming</s-badge>
          </s-stack>
        </s-stack>
      </s-stack>
    </s-section>
  );
}
