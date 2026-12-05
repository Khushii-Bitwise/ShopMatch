import { useState } from "react";
import { createId, formatCommaList, parseCommaList } from "../../utils/helpers";

function createEmptyQuestion() {
  return {
    id: createId("q"),
    text: "",
    type: "single_choice",
    attributeKey: "",
    required: true,
    options: [
      { id: createId("opt"), label: "", value: "", tags: [], minPrice: "", maxPrice: "", nextQuestionId: "" },
    ],
  };
}

export default function QuizForm({ initialQuiz, onSave, onCancel, saving }) {
  const [title, setTitle] = useState(initialQuiz?.title || "");
  const [description, setDescription] = useState(initialQuiz?.description || "");
  const [type, setType] = useState(initialQuiz?.type || "product_finder");
  const [isActive, setIsActive] = useState(
    initialQuiz?.isActive !== undefined ? initialQuiz.isActive : true
  );
  const [questions, setQuestions] = useState(
    initialQuiz?.questions?.length ? initialQuiz.questions : [createEmptyQuestion()]
  );
  const [confirmRemoveQuestionIdx, setConfirmRemoveQuestionIdx] = useState(null);
  const [confirmRemoveOptionKey, setConfirmRemoveOptionKey] = useState(null);

  function addQuestion() {
    setQuestions((prev) => [...prev, createEmptyQuestion()]);
  }

  function removeQuestion(qIndex) {
    setQuestions((prev) => prev.filter((_, idx) => idx !== qIndex));
    setConfirmRemoveQuestionIdx(null);
    setConfirmRemoveOptionKey(null);
  }

  function updateQuestion(qIndex, field, value) {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === qIndex ? { ...q, [field]: value } : q))
    );
  }

  function addOption(qIndex) {
    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === qIndex
          ? {
              ...q,
              options: [
                ...q.options,
                { id: createId("opt"), label: "", value: "", tags: [], minPrice: "", maxPrice: "", nextQuestionId: "" },
              ],
            }
          : q
      )
    );
  }

  function updateOption(qIndex, oIndex, field, value) {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIndex) return q;
        const options = q.options.map((opt, idx2) =>
          idx2 === oIndex ? { ...opt, [field]: value } : opt
        );
        return { ...q, options };
      })
    );
  }

  function removeOption(qIndex, oIndex) {
    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === qIndex
          ? { ...q, options: q.options.filter((_, idx2) => idx2 !== oIndex) }
          : q
      )
    );
    setConfirmRemoveOptionKey(null);
  }

  function handleSave() {
    if (!title.trim()) return;

    const cleanedQuestions = questions
      .filter((q) => q.text.trim())
      .map((q) => ({
        ...q,
        options: (q.options || [])
          .filter((o) => o.label.trim())
          .map((o) => ({
            ...o,
            value: o.value.trim() || o.label.trim().toLowerCase().replace(/\s+/g, "-"),
            minPrice: o.minPrice !== "" && o.minPrice !== null && o.minPrice !== undefined ? Number(o.minPrice) : null,
            maxPrice: o.maxPrice !== "" && o.maxPrice !== null && o.maxPrice !== undefined ? Number(o.maxPrice) : null,
            nextQuestionId: o.nextQuestionId || null,
          })),
      }));

    onSave({
      title: title.trim(),
      description: description.trim(),
      type,
      isActive,
      questions: cleanedQuestions,
    });
  }

  return (
    <s-section heading={initialQuiz?._id ? `Edit Quiz: ${initialQuiz.title}` : "Create New Quiz"}>
      <s-stack direction="block" gap="large">
        <s-grid gridTemplateColumns="2fr 1fr" gap="base">
          <s-text-field
            label="Quiz Title"
            autocomplete="off"
            required
            value={title}
            placeholder="e.g. Find Your Perfect Skincare Routine"
            onInput={(e) => setTitle(e.currentTarget.value)}
            onChange={(e) => setTitle(e.currentTarget.value)}
          />

          <s-select
            label="Quiz Type"
            value={type}
            onChange={(e) => setType(e.currentTarget.value)}
          >
            <s-option value="product_finder">Product Finder (General)</s-option>
            <s-option value="gift_finder">Smart Gift Finder (#7)</s-option>
            <s-option value="compatibility">Compatibility Checker (#8)</s-option>
          </s-select>
        </s-grid>

        <s-text-field
          label="Description"
          autocomplete="off"
          value={description}
          placeholder="Short description for merchants"
          onInput={(e) => setDescription(e.currentTarget.value)}
          onChange={(e) => setDescription(e.currentTarget.value)}
        />

        <s-checkbox
          label="Active (Published)"
          checked={isActive}
          onChange={(e) => setIsActive(e.currentTarget.checked)}
        />

        <s-divider />

        <s-stack direction="inline" justifyContent="space-between" alignItems="center">
          <s-heading>Questions ({questions.length})</s-heading>
          <s-button onClick={addQuestion}>+ Add Question</s-button>
        </s-stack>

        {questions.map((q, qIndex) => (
          <s-box key={q.id} padding="base" borderWidth="base" borderRadius="base" background="subdued">
            <s-stack direction="block" gap="base">
              <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                <s-heading>Question {qIndex + 1}</s-heading>
                {questions.length > 1 ? (
                  confirmRemoveQuestionIdx === qIndex ? (
                    <s-stack direction="inline" gap="small-100" alignItems="center">
                      <s-text tone="critical">Remove Question {qIndex + 1}?</s-text>
                      <s-button
                        variant="primary"
                        tone="critical"
                        onClick={() => removeQuestion(qIndex)}
                      >
                        Yes, Remove
                      </s-button>
                      <s-button onClick={() => setConfirmRemoveQuestionIdx(null)}>
                        Cancel
                      </s-button>
                    </s-stack>
                  ) : (
                    <s-button tone="critical" onClick={() => setConfirmRemoveQuestionIdx(qIndex)}>
                      Remove Question
                    </s-button>
                  )
                ) : null}
              </s-stack>

              <s-grid gridTemplateColumns="2fr 1fr" gap="base">
                <s-text-field
                  label="Question Text"
                  autocomplete="off"
                  value={q.text}
                  placeholder="Enter question text (e.g. What is your budget?)"
                  onInput={(e) => updateQuestion(qIndex, "text", e.currentTarget.value)}
                  onChange={(e) => updateQuestion(qIndex, "text", e.currentTarget.value)}
                />

                <s-select
                  label="Question Type"
                  value={q.type}
                  onChange={(e) => updateQuestion(qIndex, "type", e.currentTarget.value)}
                >
                  <s-option value="single_choice">Single Choice</s-option>
                  <s-option value="multi_choice">Multi Choice</s-option>
                  <s-option value="budget_range">Budget Range (#5)</s-option>
                  <s-option value="compatibility_input">Compatibility (#8)</s-option>
                </s-select>
              </s-grid>

              <s-divider />

              <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                <s-text fontWeight="semibold">Options</s-text>
                <s-button onClick={() => addOption(qIndex)}>+ Add Option</s-button>
              </s-stack>

              {(q.options || []).map((opt, oIndex) => (
                <s-box key={opt.id} padding="base" borderWidth="base" borderRadius="base" background="base">
                  <s-stack direction="block" gap="small-100">
                    <s-grid gridTemplateColumns="1fr 1fr 1fr" gap="base">
                      <s-text-field
                        label={`Option ${oIndex + 1} Label`}
                        autocomplete="off"
                        value={opt.label}
                        placeholder="e.g. Dry Skin"
                        onInput={(e) => updateOption(qIndex, oIndex, "label", e.currentTarget.value)}
                        onChange={(e) => updateOption(qIndex, oIndex, "label", e.currentTarget.value)}
                      />
                      <s-text-field
                        label="Match Tags (comma-separated)"
                        autocomplete="off"
                        value={formatCommaList(opt.tags)}
                        placeholder="e.g. dry-skin, hydrating"
                        onInput={(e) =>
                          updateOption(qIndex, oIndex, "tags", parseCommaList(e.currentTarget.value))
                        }
                        onChange={(e) =>
                          updateOption(qIndex, oIndex, "tags", parseCommaList(e.currentTarget.value))
                        }
                      />
                      <s-select
                        label="Branching (Next Question)"
                        value={opt.nextQuestionId || ""}
                        onChange={(e) =>
                          updateOption(qIndex, oIndex, "nextQuestionId", e.currentTarget.value)
                        }
                      >
                        <s-option value="">Next: Default order</s-option>
                        {questions
                          .filter((other) => other.id !== q.id)
                          .map((other) => (
                            <s-option key={other.id} value={other.id}>
                              Jump to Q{questions.findIndex((x) => x.id === other.id) + 1}
                            </s-option>
                          ))}
                      </s-select>
                    </s-grid>

                    {q.type === "budget_range" ? (
                      <s-grid gridTemplateColumns="1fr 1fr" gap="base">
                        <s-text-field
                          label="Min Price (optional)"
                          autocomplete="off"
                          value={opt.minPrice ?? ""}
                          placeholder="e.g. 0"
                          onInput={(e) => updateOption(qIndex, oIndex, "minPrice", e.currentTarget.value)}
                          onChange={(e) => updateOption(qIndex, oIndex, "minPrice", e.currentTarget.value)}
                        />
                        <s-text-field
                          label="Max Price (optional)"
                          autocomplete="off"
                          value={opt.maxPrice ?? ""}
                          placeholder="e.g. 25"
                          onInput={(e) => updateOption(qIndex, oIndex, "maxPrice", e.currentTarget.value)}
                          onChange={(e) => updateOption(qIndex, oIndex, "maxPrice", e.currentTarget.value)}
                        />
                      </s-grid>
                    ) : null}

                    {q.options.length > 1 ? (
                      <s-stack direction="inline" justifyContent="end" gap="small-100" alignItems="center">
                        {confirmRemoveOptionKey === `${qIndex}-${oIndex}` ? (
                          <>
                            <s-text tone="critical">Remove Option {oIndex + 1}?</s-text>
                            <s-button
                              variant="primary"
                              tone="critical"
                              onClick={() => removeOption(qIndex, oIndex)}
                            >
                              Yes, Remove
                            </s-button>
                            <s-button onClick={() => setConfirmRemoveOptionKey(null)}>
                              Cancel
                            </s-button>
                          </>
                        ) : (
                          <s-button
                            tone="critical"
                            onClick={() => setConfirmRemoveOptionKey(`${qIndex}-${oIndex}`)}
                          >
                            Remove Option
                          </s-button>
                        )}
                      </s-stack>
                    ) : null}
                  </s-stack>
                </s-box>
              ))}
            </s-stack>
          </s-box>
        ))}

        <s-stack direction="inline" gap="base">
          <s-button variant="primary" disabled={saving || !title.trim()} onClick={handleSave}>
            {saving ? "Saving..." : "Save Quiz"}
          </s-button>
          <s-button onClick={onCancel}>Cancel</s-button>
        </s-stack>
      </s-stack>
    </s-section>
  );
}
