import { useCallback, useEffect, useState } from "react";
import QuizList from "../components/QuizBuilder/QuizList";
import QuizForm from "../components/QuizBuilder/QuizForm";
import QuizPreview from "../components/QuizBuilder/QuizPreview";
import QuizBuilderGuide from "../components/QuizBuilder/QuizBuilderGuide";
import StatusBanner from "../components/Common/StatusBanner";

export default function QuizBuilder({ api }) {
  const [quizzes, setQuizzes] = useState([]);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [previewQuiz, setPreviewQuiz] = useState(null);
  const [deletingQuiz, setDeletingQuiz] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [banner, setBanner] = useState({ tone: "info", message: "" });

  const loadQuizzes = useCallback(async () => {
    try {
      const res = await api.getQuizzes();
      setQuizzes(res.quizzes || []);
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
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
      await loadQuizzes();
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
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
      {!showForm && !previewQuiz ? (
        <s-button
          slot="primary-action"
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
      <StatusBanner
        tone={banner.tone}
        message={banner.message}
        onDismiss={() => setBanner({ tone: "info", message: "" })}
      />

      {showForm ? (
        <>
          <QuizForm
            key={editingQuiz?._id || "new"}
            initialQuiz={editingQuiz}
            saving={saving}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingQuiz(null);
            }}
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
              setPreviewQuiz(quiz);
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
