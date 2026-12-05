const QUIZ_TYPE_LABELS = {
  product_finder: "Product Finder",
  gift_finder: "Smart Gift Finder",
  compatibility: "Compatibility Checker",
};

export default function RecentQuizzes({ quizzes, onNavigate }) {
  return (
    <s-section heading="Recent Quizzes">
      {!quizzes.length ? (
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="base">
            <s-paragraph>
              You haven&apos;t created any quizzes yet. Build your first quiz to start matching shoppers with the right products.
            </s-paragraph>
            <s-box>
              <s-button variant="primary" onClick={() => onNavigate("/app/quizzes")}>
                Create First Quiz
              </s-button>
            </s-box>
          </s-stack>
        </s-box>
      ) : (
        <s-table>
          <s-table-header-row>
            <s-table-header>Quiz Title</s-table-header>
            <s-table-header>Type</s-table-header>
            <s-table-header>Questions</s-table-header>
            <s-table-header>Status</s-table-header>
          </s-table-header-row>
          <s-table-body>
            {quizzes.slice(0, 5).map((quiz) => (
              <s-table-row key={quiz._id}>
                <s-table-cell>
                  <s-text fontWeight="semibold">{quiz.title}</s-text>
                </s-table-cell>
                <s-table-cell>
                  <s-badge tone="info">
                    {QUIZ_TYPE_LABELS[quiz.type] || quiz.type}
                  </s-badge>
                </s-table-cell>
                <s-table-cell>{(quiz.questions || []).length}</s-table-cell>
                <s-table-cell>
                  <s-badge tone={quiz.isActive ? "success" : "neutral"}>
                    {quiz.isActive ? "Active" : "Draft"}
                  </s-badge>
                </s-table-cell>
              </s-table-row>
            ))}
          </s-table-body>
        </s-table>
      )}
    </s-section>
  );
}
