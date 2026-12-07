export default function QuizBuilderGuide() {
  return (
    <s-section slot="aside" heading="How to Build a Quiz">
      <s-stack direction="block" gap="base">
        <s-box>
          <s-stack direction="block" gap="small-100">
            <s-text fontWeight="semibold">1. Quiz Details</s-text>
            <s-text tone="subdued">
              Enter a title, choose the quiz type (Product Finder, Gift Finder, or Compatibility), and keep it Active to publish.
            </s-text>
          </s-stack>
        </s-box>

        <s-divider />

        <s-box>
          <s-stack direction="block" gap="small-100">
            <s-text fontWeight="semibold">2. Match Tags (For Match Score)</s-text>
            <s-text tone="subdued">
              Add comma-separated tags on each option (e.g. In-Ear, Neckband) that match your synced product tags in Catalog &amp; Sync.
            </s-text>
          </s-stack>
        </s-box>

        <s-divider />

        <s-box>
          <s-stack direction="block" gap="small-100">
            <s-text fontWeight="semibold">3. Budget, Compatibility &amp; Gift Questions</s-text>
            <s-text tone="subdued">
              Use &quot;Budget Range (Price Filter)&quot; for Min/Max price, &quot;Compatibility Check&quot; for Compatible With, and &quot;Gift Occasion&quot; for Gift Occasions in Catalog &amp; Sync.
            </s-text>
          </s-stack>
        </s-box>

        <s-divider />

        <s-box>
          <s-stack direction="block" gap="small-100">
            <s-text fontWeight="semibold">4. Branching &amp; Preview</s-text>
            <s-text tone="subdued">
              Optionally jump to a specific question per answer, then save and click Preview to test live Match Scores.
            </s-text>
          </s-stack>
        </s-box>
      </s-stack>
    </s-section>
  );
}
