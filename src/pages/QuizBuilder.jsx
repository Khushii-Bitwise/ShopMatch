import { useCallback, useEffect, useState } from "react";
import QuizList from "../components/QuizBuilder/QuizList";
import QuizForm from "../components/QuizBuilder/QuizForm";
import StatusBanner from "../components/Common/StatusBanner";

export default function QuizBuilder({ api }) {
  const [quizzes, setQuizzes] = useState([]);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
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

  async function handleDelete(quizId) {
    try {
      await api.deleteQuiz(quizId);
      setBanner({ tone: "success", message: "Quiz deleted." });
      await loadQuizzes();
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
    }
  }

  return (
    <s-page heading="Interactive Quiz Builder">
      <StatusBanner
        tone={banner.tone}
        message={banner.message}
        onDismiss={() => setBanner({ tone: "info", message: "" })}
      />

      {showForm ? (
        <QuizForm
          initialQuiz={editingQuiz}
          saving={saving}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingQuiz(null);
          }}
        />
      ) : (
        <QuizList
          quizzes={quizzes}
          onCreateNew={() => {
            setEditingQuiz(null);
            setShowForm(true);
          }}
          onEdit={(quiz) => {
            setEditingQuiz(quiz);
            setShowForm(true);
          }}
          onDelete={handleDelete}
        />
      )}
    </s-page>
  );
}
