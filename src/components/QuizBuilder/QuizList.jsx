import { useIsMobile } from "../../hooks/useIsMobile";

const QUIZ_TYPE_LABELS = {
  product_finder: "Product Finder",
  gift_finder: "Smart Gift Finder",
  compatibility: "Compatibility Checker",
};

export default function QuizList({ quizzes, onEdit, onPreview, onDelete, onCreateNew }) {
  const isMobile = useIsMobile();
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
      ) : isMobile ? (
        <s-stack direction="block" gap="base">
          {quizzes.map((quiz) => (
            <s-box key={quiz._id} padding="base" borderWidth="base" borderRadius="base" background="subdued">
              <s-stack direction="block" gap="small-100">
                <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="small-100">
                  <s-text fontWeight="semibold">{quiz.title}</s-text>
                  <s-badge tone={quiz.isActive ? "success" : "neutral"}>
                    {quiz.isActive ? "Active" : "Draft"}
                  </s-badge>
                </s-stack>

                <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="small-100">
                  <s-badge tone="info">
                    {QUIZ_TYPE_LABELS[quiz.type] || quiz.type}
                  </s-badge>
                  <s-text tone="subdued">
                    {(quiz.questions || []).length} {(quiz.questions || []).length === 1 ? "question" : "questions"}
                  </s-text>
                </s-stack>

                <s-divider />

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
              </s-stack>
            </s-box>
          ))}
        </s-stack>
      ) : (
        <s-table>
          <s-table-header-row>
            <s-table-header listSlot="primary">Title</s-table-header>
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
