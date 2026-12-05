import { useState } from "react";

export default function QuizPreview({ quiz, api, onClose }) {
  const questions = quiz?.questions || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [history, setHistory] = useState([]);
  const [answers, setAnswers] = useState({});
  const [compatInput, setCompatInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  const currentQuestion = questions[currentIndex];

  async function submitQuiz(finalAnswers) {
    setLoading(true);
    setError("");
    try {
      const res = await api.matchProducts({
        quizId: quiz._id,
        answers: finalAnswers,
        limit: 10,
      });
      setResults(res.matches || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSelectOption(option) {
    const updatedAnswers = {
      ...answers,
      [currentQuestion.id]: option.id || option.value || option.label,
    };
    setAnswers(updatedAnswers);

    if (option.nextQuestionId) {
      const jumpIndex = questions.findIndex((q) => q.id === option.nextQuestionId);
      if (jumpIndex !== -1) {
        setHistory((prev) => [...prev, currentIndex]);
        setCurrentIndex(jumpIndex);
        return;
      }
    }

    if (currentIndex + 1 < questions.length) {
      setHistory((prev) => [...prev, currentIndex]);
      setCurrentIndex(currentIndex + 1);
    } else {
      submitQuiz(updatedAnswers);
    }
  }

  function handleCompatSubmit() {
    const val = compatInput.trim();
    if (!val) return;
    const updatedAnswers = { ...answers, [currentQuestion.id]: val };
    setAnswers(updatedAnswers);
    setCompatInput("");

    if (currentIndex + 1 < questions.length) {
      setHistory((prev) => [...prev, currentIndex]);
      setCurrentIndex(currentIndex + 1);
    } else {
      submitQuiz(updatedAnswers);
    }
  }

  function handleBack() {
    if (!history.length) return;
    const prevIdx = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setCurrentIndex(prevIdx);
  }

  function handleRestart() {
    setCurrentIndex(0);
    setHistory([]);
    setAnswers({});
    setCompatInput("");
    setResults(null);
    setError("");
  }

  return (
    <s-section heading={`Quiz Preview: ${quiz.title}`}>
      <s-stack direction="block" gap="base">
        {error ? <s-banner tone="critical">{error}</s-banner> : null}

        {!questions.length ? (
          <s-paragraph>
            This quiz has no questions yet. Edit the quiz to add questions first.
          </s-paragraph>
        ) : loading ? (
          <s-box padding="base" borderWidth="base" borderRadius="base">
            <s-text>Calculating Product Match Scores...</s-text>
          </s-box>
        ) : results !== null ? (
          <s-stack direction="block" gap="base">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-heading>Matched Products ({results.length})</s-heading>
              <s-button onClick={handleRestart}>Retake Preview</s-button>
            </s-stack>

            {!results.length ? (
              <s-paragraph>
                No matching products found for these answers. Try adjusting your product tags or budget range.
              </s-paragraph>
            ) : (
              <s-table>
                <s-table-header-row>
                  <s-table-header>Product</s-table-header>
                  <s-table-header>Price</s-table-header>
                  <s-table-header>Match Score</s-table-header>
                  <s-table-header>Reasons</s-table-header>
                </s-table-header-row>
                <s-table-body>
                  {results.map((item) => (
                    <s-table-row key={item._id}>
                      <s-table-cell>
                        <s-stack direction="inline" gap="small-100" alignItems="center">
                          {item.imageUrl ? (
                            <s-thumbnail src={item.imageUrl} alt={item.title} size="small-100" />
                          ) : null}
                          <s-text fontWeight="semibold">{item.title}</s-text>
                        </s-stack>
                      </s-table-cell>
                      <s-table-cell>
                        {item.currency} {Number(item.price || 0).toFixed(2)}
                      </s-table-cell>
                      <s-table-cell>
                        <s-badge tone={item.matchScore >= 70 ? "success" : "info"}>
                          {item.matchScore}% Match
                        </s-badge>
                      </s-table-cell>
                      <s-table-cell>
                        {(item.matchedReasons || []).join(" • ") || "Catalog match"}
                      </s-table-cell>
                    </s-table-row>
                  ))}
                </s-table-body>
              </s-table>
            )}
          </s-stack>
        ) : (
          <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
            <s-stack direction="block" gap="base">
              <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                <s-text tone="subdued">
                  Question {currentIndex + 1} of {questions.length}
                </s-text>
                <s-badge tone="info">{currentQuestion.type}</s-badge>
              </s-stack>

              <s-heading>{currentQuestion.text}</s-heading>

              <s-stack direction="block" gap="small-100">
                {(currentQuestion.options || []).map((opt) => (
                  <s-button
                    key={opt.id || opt.label}
                    variant="secondary"
                    onClick={() => handleSelectOption(opt)}
                  >
                    {opt.label}
                  </s-button>
                ))}
              </s-stack>

              {currentQuestion.type === "compatibility_input" &&
              !(currentQuestion.options || []).length ? (
                <s-stack direction="inline" gap="base" alignItems="end">
                  <s-text-field
                    label="Enter your device or model"
                    autocomplete="off"
                    value={compatInput}
                    placeholder="e.g. iPhone 15"
                    onInput={(e) => setCompatInput(e.currentTarget.value)}
                    onChange={(e) => setCompatInput(e.currentTarget.value)}
                  />
                  <s-button variant="primary" onClick={handleCompatSubmit}>
                    Next
                  </s-button>
                </s-stack>
              ) : null}

              {history.length > 0 ? (
                <s-box>
                  <s-button onClick={handleBack}>Back</s-button>
                </s-box>
              ) : null}
            </s-stack>
          </s-box>
        )}

        <s-box>
          <s-button onClick={onClose}>Close Preview</s-button>
        </s-box>
      </s-stack>
    </s-section>
  );
}
