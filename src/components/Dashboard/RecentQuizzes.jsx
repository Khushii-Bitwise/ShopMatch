import { useIsMobile } from "../../hooks/useIsMobile";

const QUIZ_TYPE_LABELS = {
  product_finder: "Product Finder",
  gift_finder: "Smart Gift Finder",
  compatibility: "Compatibility Checker",
};

export default function RecentQuizzes({ quizzes, bundles = [], onNavigate }) {
  const isMobile = useIsMobile();

  return (
    <>
      <s-section heading="Recent Quizzes">
        {!quizzes.length ? (
          <s-empty-state heading="Create your first shopping quiz">
            <s-text slot="subheading">
              Guide undecided shoppers to the right products with personalized questions and Match Scores.
            </s-text>
            <s-button
              slot="primary-action"
              variant="primary"
              icon="plus-circle"
              onClick={() => onNavigate("/app/quizzes")}
            >
              Create First Quiz
            </s-button>
            <s-button
              slot="secondary-actions"
              onClick={() => onNavigate("/app/catalog")}
            >
              View Catalog
            </s-button>
          </s-empty-state>
        ) : (
          <s-stack direction="block" gap="base">
            {isMobile ? (
              <s-stack direction="block" gap="base">
                {quizzes.slice(0, 5).map((quiz) => (
                  <s-box key={quiz._id} padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-stack direction="block" gap="small-100">
                      <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="small-100">
                        <s-text fontWeight="semibold">{quiz.title}</s-text>
                        <s-badge tone={quiz.isActive ? "success" : "neutral"}>
                          {quiz.isActive ? "Active" : "Draft"}
                        </s-badge>
                      </s-stack>

                      <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="small-100">
                        <s-badge tone="neutral">
                          {QUIZ_TYPE_LABELS[quiz.type] || quiz.type}
                        </s-badge>
                        <s-text tone="subdued">
                          {(quiz.questions || []).length} {(quiz.questions || []).length === 1 ? "question" : "questions"}
                        </s-text>
                      </s-stack>

                      <s-divider />

                      <s-stack direction="inline" justifyContent="end">
                        <s-button
                          variant="tertiary"
                          icon="view"
                          onClick={() => onNavigate(`/app/preview?quizId=${quiz._id}`)}
                        >
                          Preview
                        </s-button>
                      </s-stack>
                    </s-stack>
                  </s-box>
                ))}
              </s-stack>
            ) : (
              <s-table>
                <s-table-header-row>
                  <s-table-header listSlot="primary">Quiz Title</s-table-header>
                  <s-table-header>Type</s-table-header>
                  <s-table-header>Questions</s-table-header>
                  <s-table-header>Status</s-table-header>
                  <s-table-header>Action</s-table-header>
                </s-table-header-row>
                <s-table-body>
                  {quizzes.slice(0, 5).map((quiz) => (
                    <s-table-row key={quiz._id}>
                      <s-table-cell>
                        <s-text fontWeight="semibold">{quiz.title}</s-text>
                      </s-table-cell>
                      <s-table-cell>
                        <s-badge tone="neutral">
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
                        <s-button
                          variant="secondary"
                          icon="view"
                          onClick={() => onNavigate(`/app/preview?quizId=${quiz._id}`)}
                        >
                          Preview
                        </s-button>
                      </s-table-cell>
                    </s-table-row>
                  ))}
                </s-table-body>
              </s-table>
            )}
            <s-stack direction="inline" justifyContent="end">
              <s-button
                variant={isMobile ? "tertiary" : "secondary"}
                onClick={() => onNavigate("/app/quizzes")}
              >
                Manage All Quizzes
              </s-button>
            </s-stack>
          </s-stack>
        )}
      </s-section>

      {bundles.length > 0 ? (
        <s-section heading="Active Value Bundles">
          <s-stack direction="block" gap="base">
            {bundles.slice(0, 3).map((bundle) => (
              <s-box key={bundle._id} padding="base" borderWidth="base" borderRadius="base" background="subdued">
                <s-stack
                  direction={isMobile ? "block" : "inline"}
                  justifyContent="space-between"
                  alignItems={isMobile ? "start" : "center"}
                  gap="small-100"
                >
                  <s-stack direction="block" gap="small-100">
                    <s-stack direction="inline" gap="small-100" alignItems="center">
                      <s-text fontWeight="semibold">{bundle.title}</s-text>
                      <s-badge tone={bundle.isActive ? "success" : "neutral"}>
                        {bundle.isActive ? "Active" : "Draft"}
                      </s-badge>
                    </s-stack>
                    <s-text tone="subdued">
                      {(bundle.products || []).map((p) => p.title).join(" + ")}
                    </s-text>
                  </s-stack>
                  <s-stack direction="inline" gap="small-100" alignItems="center">
                    <s-text fontWeight="semibold">
                      {bundle.currency} {Number(bundle.bundlePrice || 0).toFixed(2)}
                    </s-text>
                    {bundle.savings > 0 ? (
                      <s-badge tone="success">
                        Save {bundle.currency} {Number(bundle.savings).toFixed(2)}
                      </s-badge>
                    ) : null}
                  </s-stack>
                </s-stack>
              </s-box>
            ))}
            <s-stack direction="inline" justifyContent="end">
              <s-button
                variant={isMobile ? "tertiary" : "secondary"}
                onClick={() => onNavigate("/app/bundles")}
              >
                Manage Bundles
              </s-button>
            </s-stack>
          </s-stack>
        </s-section>
      ) : null}
    </>
  );
}
