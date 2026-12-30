import { useCallback, useEffect, useRef, useState } from "react";
import QuizList from "../components/QuizBuilder/QuizList";
import QuizForm from "../components/QuizBuilder/QuizForm";
import QuizPreview from "../components/QuizBuilder/QuizPreview";
import QuizBuilderGuide from "../components/QuizBuilder/QuizBuilderGuide";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";
import UnsavedChangesBanner from "../components/Common/UnsavedChangesBanner";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";

function collectUniqueFieldValues(products, field) {
  const seen = new Set();
  const values = [];
  for (const product of products || []) {
    for (const raw of product?.[field] || []) {
      const val = String(raw || "").trim();
      if (!val) continue;
      const key = val.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      values.push(val);
    }
  }
  return values.sort((a, b) => a.localeCompare(b));
}

export default function QuizBuilder({ api, onNavigate }) {
  const [quizzes, setQuizzes] = useState([]);
  const [catalogSuggestions, setCatalogSuggestions] = useState({
    compatibleWith: [],
    occasions: [],
  });
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [previewQuiz, setPreviewQuiz] = useState(null);
  const [deletingQuiz, setDeletingQuiz] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [banner, setBanner] = useState({ tone: "info", message: "" });
  const saveRef = useRef(null);
  const { pendingLeave, requestLeave, clearPendingLeave, confirmDiscard } = useUnsavedChanges(
    showForm && isDirty
  );

  const guardedNavigate = useCallback(
    (path) => {
      if (onNavigate) requestLeave(() => onNavigate(path));
    },
    [onNavigate, requestLeave]
  );

  const loadQuizzes = useCallback(async () => {
    setRefreshing(true);
    try {
      const [quizRes, prodRes] = await Promise.all([
        api.getQuizzes(),
        api.getProducts({ page: 1, limit: 100 }).catch(() => ({ products: [] })),
      ]);
      setQuizzes(quizRes.quizzes || []);
      const products = prodRes?.products || [];
      setCatalogSuggestions({
        compatibleWith: collectUniqueFieldValues(products, "compatibleWith"),
        occasions: collectUniqueFieldValues(products, "occasions"),
      });
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
    } finally {
      setRefreshing(false);
    }
  }, [api]);

  useEffect(() => {
    loadQuizzes();
  }, [loadQuizzes]);

  async function handleSave(payload) {
    setSaving(true);
    try {
      if (editingQuiz?._id) {
        await api.updateQuiz(editingQuiz._id, payload);
        setBanner({ tone: "success", message: "Quiz updated!" });
      } else {
        await api.createQuiz(payload);
        setBanner({ tone: "success", message: "New quiz created!" });
      }
      setShowForm(false);
      setEditingQuiz(null);
      setIsDirty(false);
      clearPendingLeave();
      await loadQuizzes();
      return true;
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingQuiz?._id) return;
    setDeleting(true);
    try {
      await api.deleteQuiz(deletingQuiz._id);
      setBanner({ tone: "success", message: `Deleted "${deletingQuiz.title}".` });
      setDeletingQuiz(null);
      await loadQuizzes();
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <s-page heading="Interactive Quiz Builder">
      <s-box paddingBlockEnd="base">
        <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
          <s-stack direction="inline" alignItems="center" gap="small">
            <s-button
              variant="tertiary"
              icon="arrow-left"
              accessibilityLabel="Back to Dashboard"
              onClick={() => guardedNavigate("/app")}
            />
            <s-stack direction="block" gap="small-100">
              <s-heading>Quizzes</s-heading>
              <s-text tone="subdued">Build interactive product finder and compatibility quizzes.</s-text>
            </s-stack>
          </s-stack>
          <s-stack direction="inline" gap="small">
            <s-button variant="primary" icon="refresh" loading={refreshing} onClick={loadQuizzes}>
              Refresh
            </s-button>
            {!showForm && !previewQuiz ? (
              <s-button
                variant="primary"
                onClick={() => {
                  setEditingQuiz(null);
                  setDeletingQuiz(null);
                  setShowForm(true);
                }}
              >
                Create Quiz
              </s-button>
            ) : null}
          </s-stack>
        </s-stack>
      </s-box>
      <StatusBanner
        tone={banner.tone}
        message={banner.message}
        onDismiss={() => setBanner({ tone: "info", message: "" })}
      />
      <UnsavedChangesBanner
        visible={Boolean(pendingLeave)}
        saving={saving}
        onSaveAndLeave={async () => {
          const ok = await saveRef.current?.();
          if (ok) confirmDiscard();
        }}
        onDiscard={() => {
          setIsDirty(false);
          confirmDiscard();
        }}
        onKeepEditing={clearPendingLeave}
      />

      {showForm ? (
        <>
          <s-box>
            <s-button
              icon="arrow-left"
              onClick={() =>
                requestLeave(() => {
                  setShowForm(false);
                  setEditingQuiz(null);
                  setIsDirty(false);
                })
              }
            >
              Back to Quizzes
            </s-button>
          </s-box>
          <QuizForm
            key={editingQuiz?._id || "new"}
            initialQuiz={editingQuiz}
            catalogSuggestions={catalogSuggestions}
            onOpenCatalog={onNavigate ? () => guardedNavigate("/app/catalog") : null}
            saving={saving}
            onSave={handleSave}
            onDirtyChange={setIsDirty}
            onRegisterSave={(fn) => {
              saveRef.current = fn;
            }}
            onCancel={() =>
              requestLeave(() => {
                setShowForm(false);
                setEditingQuiz(null);
                setIsDirty(false);
              })
            }
          />
          <QuizBuilderGuide />
        </>
      ) : previewQuiz ? (
        <QuizPreview
          key={previewQuiz._id}
          quiz={previewQuiz}
          api={api}
          onClose={() => setPreviewQuiz(null)}
        />
      ) : (
        <>
          {deletingQuiz ? (
            <s-section heading="Confirm Quiz Deletion">
              <s-stack direction="block" gap="base">
                <s-banner tone="warning">
                  Are you sure you want to delete &quot;{deletingQuiz.title}&quot;? This action cannot be undone.
                </s-banner>
                <s-stack direction="inline" gap="base">
                  <s-button
                    variant="primary"
                    tone="critical"
                    disabled={deleting}
                    onClick={handleConfirmDelete}
                  >
                    {deleting ? "Deleting..." : "Yes, Delete Quiz"}
                  </s-button>
                  <s-button disabled={deleting} onClick={() => setDeletingQuiz(null)}>
                    Cancel
                  </s-button>
                </s-stack>
              </s-stack>
            </s-section>
          ) : null}

          <QuizList
            quizzes={quizzes}
            onCreateNew={() => {
              setEditingQuiz(null);
              setDeletingQuiz(null);
              setShowForm(true);
            }}
            onPreview={(quiz) => {
              setDeletingQuiz(null);
              if (onNavigate) {
                onNavigate(`/app/preview?quizId=${quiz._id}`);
              } else {
                setPreviewQuiz(quiz);
              }
            }}
            onEdit={(quiz) => {
              setEditingQuiz(quiz);
              setDeletingQuiz(null);
              setShowForm(true);
            }}
            onDelete={(quiz) => setDeletingQuiz(quiz)}
          />
        </>
      )}
    </s-page>
  );
}
