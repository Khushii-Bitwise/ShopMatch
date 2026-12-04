export default function QuizList({ quizzes, onEdit, onDelete, onCreateNew }) {
  return (
    <s-section heading="Your Quizzes">
      <s-stack direction="block" gap="base">
        <s-box>
          <s-button variant="primary" onClick={onCreateNew}>
            + Create New Quiz
          </s-button>
        </s-box>

        {!quizzes.length ? (
          <s-paragraph>
            No quizzes created yet. Click "Create New Quiz" to build your first interactive quiz.
          </s-paragraph>
        ) : (
          <s-table>
            <s-table-header-row>
              <s-table-header>Title</s-table-header>
              <s-table-header>Type</s-table-header>
              <s-table-header format="numeric">Questions</s-table-header>
              <s-table-header>Status</s-table-header>
              <s-table-header>Actions</s-table-header>
            </s-table-header-row>
            <s-table-body>
              {quizzes.map((quiz) => (
                <s-table-row key={quiz._id}>
                  <s-table-cell>
                    <s-text fontWeight="semibold">{quiz.title}</s-text>
                  </s-table-cell>
                  <s-table-cell>{quiz.type}</s-table-cell>
                  <s-table-cell>{(quiz.questions || []).length}</s-table-cell>
                  <s-table-cell>
                    <s-badge tone={quiz.isActive ? "success" : "neutral"}>
                      {quiz.isActive ? "Active" : "Draft"}
                    </s-badge>
                  </s-table-cell>
                  <s-table-cell>
                    <s-stack direction="inline" gap="small-100">
                      <s-button onClick={() => onEdit(quiz)}>Edit</s-button>
                      <s-button tone="critical" onClick={() => onDelete(quiz._id)}>
                        Delete
                      </s-button>
                    </s-stack>
                  </s-table-cell>
                </s-table-row>
              ))}
            </s-table-body>
          </s-table>
        )}
      </s-stack>
    </s-section>
  );
}
