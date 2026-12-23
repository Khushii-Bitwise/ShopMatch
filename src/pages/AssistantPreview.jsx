import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import QuizPreview from "../components/QuizBuilder/QuizPreview";
import PreviewGuide from "../components/QuizBuilder/PreviewGuide";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";

const QUIZ_TYPE_LABELS = {
  product_finder: "Product Finder",
  gift_finder: "Smart Gift Finder",
  compatibility: "Compatibility Checker",
  multi_choice: "Multiple choice",
};

const QUIZZES_PER_PAGE = 5;

export default function AssistantPreview({ api, onNavigate, themeEmbedUrl }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [quizzes, setQuizzes] = useState([]);
  const [selectedId, setSelectedId] = useState(() => searchParams.get("quizId") || "");
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadQuizzes = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await api.getQuizzes();
      const list = res.quizzes || [];
      setQuizzes(list);
      setSelectedId((prevId) => {
        if (prevId && list.some((q) => q._id === prevId)) return prevId;
        return list.length > 0 ? list[0]._id : "";
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }, [api]);

  useEffect(() => {
    loadQuizzes();
  }, [loadQuizzes]);

  useEffect(() => {
    const paramId = searchParams.get("quizId");
    if (!paramId || !quizzes.length) return;
    const idx = quizzes.findIndex((q) => q._id === paramId);
    if (idx !== -1) {
      setSelectedId(paramId);
      setPage(Math.floor(idx / QUIZZES_PER_PAGE) + 1);
    }
  }, [searchParams, quizzes]);

  const totalPages = Math.max(1, Math.ceil(quizzes.length / QUIZZES_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visibleQuizzes = quizzes.slice(
    (safePage - 1) * QUIZZES_PER_PAGE,
    safePage * QUIZZES_PER_PAGE
  );
  const selectedQuiz = quizzes.find((q) => q._id === selectedId) || null;

  function handleSelectChange(id) {
    if (!id || id === selectedId) return;
    setSelectedId(id);
    setSearchParams({ quizId: id }, { replace: true });
  }

  return (
    <s-page heading="Assistant Preview">
      <s-button slot="secondary-actions" onClick={() => onNavigate("/app/quizzes")}>
        Open Quiz Builder
      </s-button>
      {themeEmbedUrl ? (
        <s-button
          slot="secondary-actions"
          icon="theme"
          href={themeEmbedUrl}
          target="_blank"
        >
          Enable in Theme
        </s-button>
      ) : null}
      <PageActionButtons
        onNavigate={onNavigate}
        onRefresh={loadQuizzes}
        refreshing={refreshing}
      />
      <StatusBanner tone="critical" message={error} onDismiss={() => setError("")} />
      <s-box>
        <s-button icon="arrow-left" onClick={() => onNavigate("/app")}>
          Back to Dashboard
        </s-button>
      </s-box>

      {!quizzes.length ? (
        <s-section heading="No Quizzes Available">
          <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
            <s-stack direction="block" gap="base">
              <s-paragraph>
                Create at least one quiz in Quiz Builder to preview the shopping assistant and match scores.
              </s-paragraph>
              <s-box>
                <s-button variant="primary" onClick={() => onNavigate("/app/quizzes")}>
                  Go to Quiz Builder
                </s-button>
              </s-box>
            </s-stack>
          </s-box>
        </s-section>
      ) : (
        <>
          <s-section heading="Select Quiz to Preview">
            <s-stack direction="block" gap="base">
              <s-choice-list
                label="Choose a quiz"
                labelAccessibilityVisibility="exclusive"
                name="preview-quiz"
                values={selectedId ? [selectedId] : []}
                onChange={(e) => handleSelectChange(e.currentTarget.values?.[0])}
              >
                {visibleQuizzes.map((q) => (
                  <s-choice
                    key={q._id}
                    value={q._id}
                    selected={q._id === selectedId}
                  >
                    {q.title}
                    <s-text slot="details" tone="subdued">
                      {QUIZ_TYPE_LABELS[q.type] || q.type} • {(q.questions || []).length} questions • {q.isActive ? "Active" : "Draft"}
                    </s-text>
                  </s-choice>
                ))}
              </s-choice-list>

              {totalPages > 1 ? (
                <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                  <s-text tone="subdued">
                    Page {safePage} of {totalPages} ({quizzes.length} quizzes)
                  </s-text>
                  <s-stack direction="inline" gap="small-100">
                    <s-button
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </s-button>
                    <s-button
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </s-button>
                  </s-stack>
                </s-stack>
              ) : null}
            </s-stack>
          </s-section>

          {selectedQuiz ? (
            <QuizPreview
              key={selectedQuiz._id}
              quiz={selectedQuiz}
              api={api}
            />
          ) : null}
          <PreviewGuide onNavigate={onNavigate} themeEmbedUrl={themeEmbedUrl} />
        </>
      )}
    </s-page>
  );
}
