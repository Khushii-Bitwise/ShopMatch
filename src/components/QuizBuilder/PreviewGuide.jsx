export default function PreviewGuide({ onNavigate, themeEmbedUrl }) {
  return (
    <s-section slot="aside" heading="How Preview Works">
      <s-stack direction="block" gap="base">
        <s-box>
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" gap="small-100" alignItems="center">
              <s-icon type="check-circle" tone="subdued" />
              <s-text fontWeight="semibold">1. Pick a Quiz</s-text>
            </s-stack>
            <s-text tone="subdued">
              Select any Active or Draft quiz from the list to test it without affecting your live store.
            </s-text>
          </s-stack>
        </s-box>

        <s-divider />

        <s-box>
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" gap="small-100" alignItems="center">
              <s-icon type="question-circle" tone="subdued" />
              <s-text fontWeight="semibold">2. Answer Questions</s-text>
            </s-stack>
            <s-text tone="subdued">
              Click through each step to verify branching paths, budget ranges, and compatibility inputs.
            </s-text>
          </s-stack>
        </s-box>

        <s-divider />

        <s-box>
          <s-stack direction="block" gap="small-100">
            <s-stack direction="inline" gap="small-100" alignItems="center">
              <s-icon type="product" tone="subdued" />
              <s-text fontWeight="semibold">3. Check Scores &amp; Compare</s-text>
            </s-stack>
            <s-text tone="subdued">
              Review Match Score percentages, match reasons, and select 2 to 3 products to test side-by-side comparison.
            </s-text>
          </s-stack>
        </s-box>

        <s-divider />

        <s-stack direction="block" gap="small-100">
          <s-button
            variant="secondary"
            icon="edit"
            onClick={() => onNavigate("/app/quizzes")}
          >
            Edit Quizzes
          </s-button>
          {themeEmbedUrl ? (
            <s-button
              variant="secondary"
              icon="theme"
              href={themeEmbedUrl}
              target="_blank"
            >
              View in Theme Editor
            </s-button>
          ) : null}
        </s-stack>
      </s-stack>
    </s-section>
  );
}
