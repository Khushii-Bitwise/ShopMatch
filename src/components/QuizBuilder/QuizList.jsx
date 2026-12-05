const QUIZ_TYPE_LABELS = {
  product_finder: "Product Finder",
  gift_finder: "Smart Gift Finder",
  compatibility: "Compatibility Checker",
};

export default function QuizList({ quizzes, onEdit, onPreview, onDelete, onCreateNew }) {
  return (
    <s-section heading="Your Quizzes">
      {!quizzes.length ? (
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="base">
            <s-paragraph>
              No quizzes created yet. Click &quot;Create Quiz&quot; to build your first interactive quiz.
            </s-paragraph>
            <s-box>
              <s-button variant="primary" onClick={onCreateNew}>
                Create First Quiz
              </s-button>
            </s-box>
          </s-stack>
        </s-box>
      ) : (
        <s-table>
          <s-table-header-row>
            <s-table-header>Title</s-table-header>
            <s-table-header>Type</s-table-header>
            <s-table-header>Questions</s-table-header>
            <s-table-header>Status</s-table-header>
            <s-table-header>Actions</s-table-header>
          </s-table-header-row>
          <s-table-body>
            {quizzes.map((quiz) => (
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
                <s-table-cell>
                  <s-stack direction="inline" gap="small-100">
                    <s-button variant="secondary" onClick={() => onPreview(quiz)}>
                      Preview
                    </s-button>
                    <s-button variant="secondary" onClick={() => onEdit(quiz)}>
                      Edit
                    </s-button>
                    <s-button tone="critical" onClick={() => onDelete(quiz)}>
                      Delete
                    </s-button>
                  </s-stack>
                </s-table-cell>
              </s-table-row>
            ))}
          </s-table-body>
        </s-table>
      )}
    </s-section>
  );
}
