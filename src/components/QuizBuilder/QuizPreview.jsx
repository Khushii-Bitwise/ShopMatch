import { useState } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

function formatBenefits(item) {
  if (item.matchedReasons?.length) return item.matchedReasons.join(" • ");
  if (item.occasions?.length) return `Great for: ${item.occasions.join(", ")}`;
  return "Catalog match";
}

export default function QuizPreview({ quiz, api, onClose }) {
  const isMobile = useIsMobile();
  const questions = quiz?.questions || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [history, setHistory] = useState([]);
  const [answers, setAnswers] = useState({});
  const [compatInput, setCompatInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);
  const [error, setError] = useState("");

  const currentQuestion = questions[currentIndex];

  async function submitQuiz(finalAnswers) {
    setLoading(true);
    setError("");
    setCompareIds([]);
    setShowCompare(false);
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

  function toggleMultiOption(optionValue, checked) {
    setAnswers((prev) => {
      const current = Array.isArray(prev[currentQuestion.id]) ? prev[currentQuestion.id] : [];
      const next = checked
        ? current.includes(optionValue)
          ? current
          : [...current, optionValue]
        : current.filter((v) => v !== optionValue);
      return { ...prev, [currentQuestion.id]: next };
    });
  }

  function handleMultiNext() {
    const selected = Array.isArray(answers[currentQuestion.id]) ? answers[currentQuestion.id] : [];
    if (!selected.length) return;

    const branchOption = (currentQuestion.options || []).find(
      (opt) => selected.includes(opt.id || opt.value || opt.label) && opt.nextQuestionId
    );
    if (branchOption?.nextQuestionId) {
      const jumpIndex = questions.findIndex((q) => q.id === branchOption.nextQuestionId);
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
      submitQuiz(answers);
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
    setCompareIds([]);
    setShowCompare(false);
    setError("");
  }

  function toggleCompare(id, checked) {
    setCompareIds((prev) => {
      if (checked) {
        if (prev.includes(id) || prev.length >= 3) return prev;
        return [...prev, id];
      }
      return prev.filter((item) => item !== id);
    });
  }

  const comparedItems = (results || []).filter((item) => compareIds.includes(item._id));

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
        ) : results !== null && showCompare ? (
          <s-stack direction="block" gap="base">
            <s-stack direction={isMobile ? "block" : "inline"} justifyContent="space-between" alignItems={isMobile ? "start" : "center"} gap={isMobile ? "small-100" : undefined}>
              <s-heading>Product Comparison ({comparedItems.length})</s-heading>
              <s-button onClick={() => setShowCompare(false)}>Back to Results</s-button>
            </s-stack>

            {isMobile ? (
              <s-stack direction="block" gap="base">
                {comparedItems.map((item) => (
                  <s-box key={item._id} padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-stack direction="block" gap="small-100">
                      <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="small-100">
                        <s-text fontWeight="semibold">{item.title}</s-text>
                        <s-badge tone={item.matchScore >= 70 ? "success" : "info"}>
                          {item.matchScore}% Match
                        </s-badge>
                      </s-stack>
                      <s-divider />
                      <s-stack direction="inline" justifyContent="space-between">
                        <s-text tone="subdued">Price</s-text>
                        <s-text fontWeight="semibold">{item.currency} {Number(item.price || 0).toFixed(2)}</s-text>
                      </s-stack>
                      <s-stack direction="inline" justifyContent="space-between">
                        <s-text tone="subdued">Type / Brand</s-text>
                        <s-text>{[item.productType, item.vendor].filter(Boolean).join(" • ") || "—"}</s-text>
                      </s-stack>
                      <s-stack direction="block" gap="small-100">
                        <s-text tone="subdued">Features / Tags</s-text>
                        <s-text>{(item.tags || []).slice(0, 4).join(", ") || "—"}</s-text>
                      </s-stack>
                      <s-stack direction="block" gap="small-100">
                        <s-text tone="subdued">Compatibility</s-text>
                        <s-text>{(item.compatibleWith || []).join(", ") || "—"}</s-text>
                      </s-stack>
                      <s-stack direction="block" gap="small-100">
                        <s-text tone="subdued">Benefits</s-text>
                        <s-text>{formatBenefits(item)}</s-text>
                      </s-stack>
                    </s-stack>
                  </s-box>
                ))}
              </s-stack>
            ) : (
            <s-table>
              <s-table-header-row>
                <s-table-header listSlot="primary">Attribute</s-table-header>
                {comparedItems.map((item) => (
                  <s-table-header key={item._id}>{item.title}</s-table-header>
                ))}
              </s-table-header-row>
              <s-table-body>
                <s-table-row>
                  <s-table-cell><s-text fontWeight="semibold">Match Score</s-text></s-table-cell>
                  {comparedItems.map((item) => (
                    <s-table-cell key={item._id}>
                      <s-badge tone={item.matchScore >= 70 ? "success" : "info"}>
                        {item.matchScore}% Match
                      </s-badge>
                    </s-table-cell>
                  ))}
                </s-table-row>
                <s-table-row>
                  <s-table-cell><s-text fontWeight="semibold">Price</s-text></s-table-cell>
                  {comparedItems.map((item) => (
                    <s-table-cell key={item._id}>
                      {item.currency} {Number(item.price || 0).toFixed(2)}
                    </s-table-cell>
                  ))}
                </s-table-row>
                <s-table-row>
                  <s-table-cell><s-text fontWeight="semibold">Type / Brand</s-text></s-table-cell>
                  {comparedItems.map((item) => (
                    <s-table-cell key={item._id}>
                      {[item.productType, item.vendor].filter(Boolean).join(" • ") || "—"}
                    </s-table-cell>
                  ))}
                </s-table-row>
                <s-table-row>
                  <s-table-cell><s-text fontWeight="semibold">Features / Tags</s-text></s-table-cell>
                  {comparedItems.map((item) => (
                    <s-table-cell key={item._id}>
                      {(item.tags || []).slice(0, 4).join(", ") || "—"}
                    </s-table-cell>
                  ))}
                </s-table-row>
                <s-table-row>
                  <s-table-cell><s-text fontWeight="semibold">Compatibility</s-text></s-table-cell>
                  {comparedItems.map((item) => (
                    <s-table-cell key={item._id}>
                      {(item.compatibleWith || []).join(", ") || "—"}
                    </s-table-cell>
                  ))}
                </s-table-row>
                <s-table-row>
                  <s-table-cell><s-text fontWeight="semibold">Benefits</s-text></s-table-cell>
                  {comparedItems.map((item) => (
                    <s-table-cell key={item._id}>
                      {formatBenefits(item)}
                    </s-table-cell>
                  ))}
                </s-table-row>
              </s-table-body>
            </s-table>
            )}
          </s-stack>
        ) : results !== null ? (
          <s-stack direction="block" gap="base">
            <s-stack direction={isMobile ? "block" : "inline"} justifyContent="space-between" alignItems={isMobile ? "start" : "center"} gap={isMobile ? "small-100" : undefined}>
              <s-heading>Matched Products ({results.length})</s-heading>
              <s-stack direction="inline" gap="small-100">
                {compareIds.length >= 2 ? (
                  <s-button variant="primary" onClick={() => setShowCompare(true)}>
                    Compare ({compareIds.length})
                  </s-button>
                ) : null}
                <s-button onClick={handleRestart}>Retake Preview</s-button>
              </s-stack>
            </s-stack>

            {!results.length ? (
              <s-paragraph>
                No matching products found for these answers. Try adjusting your product tags or budget range.
              </s-paragraph>
            ) : isMobile ? (
              <s-stack direction="block" gap="base">
                {results.map((item) => (
                  <s-box key={item._id} padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-stack direction="block" gap="small-100">
                      <s-stack direction="inline" gap="small-100" alignItems="center">
                        {item.imageUrl ? (
                          <s-thumbnail src={item.imageUrl} alt={item.title} size="small-100" />
                        ) : null}
                        <s-text fontWeight="semibold">{item.title}</s-text>
                      </s-stack>

                      <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                        <s-text fontWeight="semibold">
                          {item.currency} {Number(item.price || 0).toFixed(2)}
                        </s-text>
                        <s-badge tone={item.matchScore >= 70 ? "success" : "info"}>
                          {item.matchScore}% Match
                        </s-badge>
                      </s-stack>

                      <s-text tone="subdued">
                        {(item.matchedReasons || []).join(" • ") || "Catalog match"}
                      </s-text>

                      <s-divider />

                      <s-checkbox
                        label="Compare"
                        checked={compareIds.includes(item._id)}
                        disabled={!compareIds.includes(item._id) && compareIds.length >= 3}
                        onChange={(e) => toggleCompare(item._id, e.currentTarget.checked)}
                      />
                    </s-stack>
                  </s-box>
                ))}
              </s-stack>
            ) : (
              <s-table>
                <s-table-header-row>
                  <s-table-header>Compare</s-table-header>
                  <s-table-header listSlot="primary">Product</s-table-header>
                  <s-table-header>Price</s-table-header>
                  <s-table-header>Match Score</s-table-header>
                  <s-table-header>Reasons</s-table-header>
                </s-table-header-row>
                <s-table-body>
                  {results.map((item) => (
                    <s-table-row key={item._id}>
                      <s-table-cell>
                        <s-checkbox
                          label=""
                          checked={compareIds.includes(item._id)}
                          disabled={!compareIds.includes(item._id) && compareIds.length >= 3}
                          onChange={(e) => toggleCompare(item._id, e.currentTarget.checked)}
                        />
                      </s-table-cell>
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

              {currentQuestion.type === "multi_choice" ? (
                <s-stack direction="block" gap="base">
                  <s-stack direction="block" gap="small-100">
                    {(currentQuestion.options || []).map((opt) => {
                      const val = opt.id || opt.value || opt.label;
                      const selected = Array.isArray(answers[currentQuestion.id])
                        ? answers[currentQuestion.id]
                        : [];
                      return (
                        <s-checkbox
                          key={val}
                          label={opt.label}
                          checked={selected.includes(val)}
                          onChange={(e) => toggleMultiOption(val, e.currentTarget.checked)}
                        />
                      );
                    })}
                  </s-stack>
                  <s-box>
                    <s-button
                      variant="primary"
                      disabled={!(Array.isArray(answers[currentQuestion.id]) && answers[currentQuestion.id].length)}
                      onClick={handleMultiNext}
                    >
                      {currentIndex + 1 < questions.length ? "Next" : "See Matches"}
                    </s-button>
                  </s-box>
                </s-stack>
              ) : (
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
              )}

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

        {onClose ? (
          <s-box>
            <s-button onClick={onClose}>Close Preview</s-button>
          </s-box>
        ) : null}
      </s-stack>
    </s-section>
  );
}
