import { useEffect, useState } from "react";
import { createId, formatCommaList, parseCommaList } from "../../utils/helpers";
import { useIsMobile } from "../../hooks/useIsMobile";

function createEmptyQuestion(qType = "single_choice") {
  return {
    id: createId("q"),
    text: "",
    type: qType,
    attributeKey: "",
    required: true,
    options: [
      { id: createId("opt"), label: "", value: "", tags: [], minPrice: "", maxPrice: "", nextQuestionId: "" },
    ],
  };
}

const QUIZ_TYPE_OPTIONS = [
  { value: "", label: "Select quiz type" },
  { value: "product_finder", label: "Product Finder (General)" },
  { value: "gift_finder", label: "Smart Gift Finder (#7)" },
  { value: "compatibility", label: "Compatibility Checker (#8)" },
];

const QUESTION_TYPE_OPTIONS = [
  { value: "single_choice", label: "Single Choice (Tag Match)" },
  { value: "multi_choice", label: "Multi Choice (Tag Match)" },
  { value: "budget_range", label: "Budget Range (Price Filter)" },
  { value: "compatibility_input", label: "Compatibility Check (Device / Model Fit)" },
  { value: "occasion_select", label: "Gift Occasion (Occasion Match)" },
];

function ResponsiveSelect({ isMobile, label, value, options, onChange, required = false }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((opt) => opt.value === (value || "")) || options[0];

  if (!isMobile) {
    return (
      <s-select
        label={label}
        required={required || undefined}
        value={value}
        onChange={(e) => onChange(e.currentTarget.value)}
      >
        {options.map((opt) => (
          <s-option key={opt.value} value={opt.value}>
            {opt.label}
          </s-option>
        ))}
      </s-select>
    );
  }

  return (
    <s-stack direction="block" gap="small-100">
      <s-text fontWeight="semibold">
        {label}
        {required ? " *" : ""}
      </s-text>
      <s-button
        variant="secondary"
        icon={open ? "chevron-up" : "chevron-down"}
        onClick={() => setOpen((prev) => !prev)}
      >
        {selected?.label || "Select..."}
      </s-button>
      {open ? (
        <s-box padding="small-100" borderWidth="base" borderRadius="base" background="base">
          <s-stack direction="block" gap="small-100">
            {options.map((opt) => (
              <s-button
                key={opt.value}
                variant={opt.value === (value || "") ? "primary" : "tertiary"}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                {opt.label}
              </s-button>
            ))}
          </s-stack>
        </s-box>
      ) : null}
    </s-stack>
  );
}

function getDefaultQuestionType(quizType) {
  if (quizType === "compatibility") return "compatibility_input";
  if (quizType === "gift_finder") return "occasion_select";
  return "single_choice";
}

function getQuizTypeLabel(quizType) {
  if (quizType === "compatibility") return "Compatibility Checker (#8)";
  if (quizType === "gift_finder") return "Smart Gift Finder (#7)";
  if (quizType === "product_finder") return "Product Finder (General)";
  return "Not selected";
}

function getQuizTypeGuidance(quizType, catalogSuggestions) {
  if (quizType === "compatibility") {
    const items = catalogSuggestions?.compatibleWith || [];
    if (items.length > 0) {
      return {
        tone: "info",
        message: `Compatibility Checker matches options against each product's "Compatible With" field in Catalog & Sync (found: ${items.slice(0, 5).join(", ")}${items.length > 5 ? ", ..." : ""}). Make sure your device options match those values.`,
      };
    }
    return {
      tone: "warning",
      message: `Compatibility Checker requires "Compatible With" values (e.g. iPhone, USB-C) on your products in Catalog & Sync. None are added yet — add them in Catalog & Sync so shoppers get matches.`,
    };
  }

  if (quizType === "gift_finder") {
    const items = catalogSuggestions?.occasions || [];
    if (items.length > 0) {
      return {
        tone: "info",
        message: `Smart Gift Finder matches Gift Occasion options against each product's "Gift Occasions" field in Catalog & Sync (found: ${items.slice(0, 5).join(", ")}${items.length > 5 ? ", ..." : ""}).`,
      };
    }
    return {
      tone: "warning",
      message: `Smart Gift Finder works best when products have "Gift Occasions" tags (e.g. Birthday, Anniversary) in Catalog & Sync. Add them in Catalog & Sync so occasion questions match products.`,
    };
  }

  return {
    tone: "info",
    message: `Product Finder matches your quiz option tags against each product's "Product Tags" (and Budget Range against price) in Catalog & Sync.`,
  };
}

export default function QuizForm({
  initialQuiz,
  catalogSuggestions = { compatibleWith: [], occasions: [] },
  onOpenCatalog = null,
  onSave,
  onCancel,
  onDirtyChange,
  onRegisterSave,
  saving,
}) {
  const isMobile = useIsMobile();
  const isEditing = Boolean(initialQuiz?._id);
  const [step, setStep] = useState(isEditing ? 2 : 1);
  const [title, setTitle] = useState(initialQuiz?.title || "");
  const [description, setDescription] = useState(initialQuiz?.description || "");
  const [type, setType] = useState(initialQuiz?.type || "");
  const [isActive, setIsActive] = useState(
    initialQuiz?.isActive !== undefined ? initialQuiz.isActive : true
  );
  const [questions, setQuestions] = useState(
    initialQuiz?.questions?.length
      ? initialQuiz.questions
      : [createEmptyQuestion(getDefaultQuestionType(initialQuiz?.type || ""))]
  );
  const [confirmRemoveQuestionIdx, setConfirmRemoveQuestionIdx] = useState(null);
  const [confirmRemoveOptionKey, setConfirmRemoveOptionKey] = useState(null);
  const [initialSnapshot] = useState(() =>
    JSON.stringify({
      title,
      description,
      type,
      isActive,
      questions,
    })
  );
  const isDirty = JSON.stringify({ title, description, type, isActive, questions }) !== initialSnapshot;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  function handleQuizTypeChange(newType) {
    setType(newType);
    if (!isEditing) {
      const isUntouchedBlank =
        questions.length === 1 &&
        !String(questions[0]?.text || "").trim() &&
        (questions[0]?.options || []).every((o) => !String(o?.label || "").trim());
      if (isUntouchedBlank) {
        setQuestions([createEmptyQuestion(getDefaultQuestionType(newType))]);
        setConfirmRemoveQuestionIdx(null);
        setConfirmRemoveOptionKey(null);
      }
    }
  }

  function addQuestion() {
    setQuestions((prev) => [...prev, createEmptyQuestion()]);
  }

  function removeQuestion(qIndex) {
    setQuestions((prev) => prev.filter((_, idx) => idx !== qIndex));
    setConfirmRemoveQuestionIdx(null);
    setConfirmRemoveOptionKey(null);
  }

  function moveQuestion(qIndex, direction) {
    const targetIndex = qIndex + direction;
    if (targetIndex < 0 || targetIndex >= questions.length) return;
    setQuestions((prev) => {
      const next = [...prev];
      const [moved] = next.splice(qIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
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

  function applyCatalogSuggestion(qIndex, suggestion) {
    const clean = String(suggestion || "").trim();
    if (!clean) return;
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIndex) return q;
        const currentOptions = q.options || [];
        const alreadyExists = currentOptions.some(
          (o) => String(o.label || "").trim().toLowerCase() === clean.toLowerCase()
        );
        if (alreadyExists) return q;

        const emptyIdx = currentOptions.findIndex((o) => !String(o.label || "").trim());
        if (emptyIdx !== -1) {
          return {
            ...q,
            options: currentOptions.map((o, i) =>
              i === emptyIdx ? { ...o, label: clean, value: clean } : o
            ),
          };
        }

        return {
          ...q,
          options: [
            ...currentOptions,
            { id: createId("opt"), label: clean, value: clean, tags: [], minPrice: "", maxPrice: "", nextQuestionId: "" },
          ],
        };
      })
    );
  }

  const hasValidQuestion = questions.some((q) => String(q.text || "").trim().length > 0);

  function handleSave() {
    if (!title.trim() || !type || !hasValidQuestion) return false;

    const cleanedQuestions = questions
      .filter((q) => q.text.trim())
      .map((q) => ({
        ...q,
        options: (q.options || [])
          .filter((o) => o.label.trim())
          .map((o) => ({
            ...o,
            value:
              q.type === "compatibility_input" || q.type === "occasion_select"
                ? o.label.trim()
                : o.value.trim() || o.label.trim().toLowerCase().replace(/\s+/g, "-"),
            minPrice: o.minPrice !== "" && o.minPrice !== null && o.minPrice !== undefined ? Number(o.minPrice) : null,
            maxPrice: o.maxPrice !== "" && o.maxPrice !== null && o.maxPrice !== undefined ? Number(o.maxPrice) : null,
            nextQuestionId: o.nextQuestionId || null,
          })),
      }));

    return onSave({
      title: title.trim(),
      description: description.trim(),
      type,
      isActive,
      questions: cleanedQuestions,
    });
  }

  useEffect(() => {
    onRegisterSave?.(() => handleSave());
  });

  return (
    <s-section heading={isEditing ? `Edit Quiz: ${initialQuiz.title}` : "Create New Quiz"}>
      <s-stack direction="block" gap="large">
        {isEditing || step === 2 ? (
          <s-stack direction="inline" justifyContent="end" gap="small-100">
            <s-button onClick={onCancel}>Cancel</s-button>
            <s-button
              variant="primary"
              disabled={saving || !title.trim() || !type || !hasValidQuestion}
              onClick={handleSave}
            >
              {saving ? "Saving..." : "Save Quiz"}
            </s-button>
          </s-stack>
        ) : null}
        {isEditing || step === 1 ? (
          <>
            <s-grid gridTemplateColumns={isMobile ? "1fr" : "2fr 1fr"} gap="base">
              <s-text-field
                label="Quiz Title"
                autocomplete="off"
                required
                value={title}
                placeholder="e.g. Find Your Perfect Gear"
                onInput={(e) => setTitle(e.currentTarget.value)}
                onChange={(e) => setTitle(e.currentTarget.value)}
              />

              <ResponsiveSelect
                isMobile={isMobile}
                label="Quiz Type"
                required
                value={type}
                options={QUIZ_TYPE_OPTIONS}
                onChange={handleQuizTypeChange}
              />
            </s-grid>

            {type ? (() => {
              const guidance = getQuizTypeGuidance(type, catalogSuggestions);
              return (
                <s-banner tone={guidance.tone}>
                  <s-stack direction="block" gap="small-100">
                    <s-text>{guidance.message}</s-text>
                    {onOpenCatalog ? (
                      <s-box>
                        <s-button onClick={onOpenCatalog}>Open Catalog &amp; Sync</s-button>
                      </s-box>
                    ) : null}
                  </s-stack>
                </s-banner>
              );
            })() : null}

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
          </>
        ) : (
          <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-stack direction="block" gap="small-100">
                <s-heading>{title}</s-heading>
                <s-text tone="subdued">{getQuizTypeLabel(type)}</s-text>
              </s-stack>
              <s-button onClick={() => setStep(1)}>Edit Details</s-button>
            </s-stack>
          </s-box>
        )}

        {!isEditing && step === 1 ? (
          <s-stack direction="inline" gap="base">
            <s-button
              variant="primary"
              disabled={!title.trim() || !type}
              onClick={() => setStep(2)}
            >
              Continue to Questions
            </s-button>
            <s-button onClick={onCancel}>Cancel</s-button>
          </s-stack>
        ) : (
          <>
            {isEditing ? <s-divider /> : null}

            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-heading>Questions ({questions.length})</s-heading>
              <s-button onClick={addQuestion}>+ Add Question</s-button>
            </s-stack>

            {questions.map((q, qIndex) => (
              <s-box key={q.id} padding="base" borderWidth="base" borderRadius="base" background="subdued">
                <s-stack direction="block" gap="base">
                  <s-stack
                    direction={isMobile ? "block" : "inline"}
                    justifyContent="space-between"
                    alignItems={isMobile ? "start" : "center"}
                    gap={isMobile ? "small-100" : undefined}
                  >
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
                        <s-stack direction="inline" gap="small-100" alignItems="center">
                          <s-button
                            icon="arrow-up"
                            disabled={qIndex === 0}
                            onClick={() => moveQuestion(qIndex, -1)}
                          >
                            Up
                          </s-button>
                          <s-button
                            icon="arrow-down"
                            disabled={qIndex === questions.length - 1}
                            onClick={() => moveQuestion(qIndex, 1)}
                          >
                            Down
                          </s-button>
                          <s-button tone="critical" onClick={() => setConfirmRemoveQuestionIdx(qIndex)}>
                            Remove Question
                          </s-button>
                        </s-stack>
                      )
                    ) : null}
                  </s-stack>

                  <s-grid gridTemplateColumns={isMobile ? "1fr" : "2fr 1fr"} gap="base">
                    <s-text-field
                      label="Question Text"
                      autocomplete="off"
                      value={q.text}
                      placeholder="Enter question text (e.g. What is your budget?)"
                      onInput={(e) => updateQuestion(qIndex, "text", e.currentTarget.value)}
                      onChange={(e) => updateQuestion(qIndex, "text", e.currentTarget.value)}
                    />

                    <ResponsiveSelect
                      isMobile={isMobile}
                      label="Question Type"
                      value={q.type}
                      options={QUESTION_TYPE_OPTIONS}
                      onChange={(val) => updateQuestion(qIndex, "type", val)}
                    />
                  </s-grid>

                  {q.type === "compatibility_input" ? (
                    <s-stack direction="block" gap="small-100">
                      <s-text tone="subdued">
                        Options below match against each product&apos;s &quot;Compatible With&quot; field in Catalog &amp; Sync.
                      </s-text>
                      {(catalogSuggestions.compatibleWith || []).length > 0 ? (
                        <s-stack direction="inline" gap="small-100" alignItems="center">
                          <s-text tone="subdued">Catalog suggestions:</s-text>
                          {catalogSuggestions.compatibleWith.map((item) => {
                            const isAdded = (q.options || []).some(
                              (o) => String(o.label || "").trim().toLowerCase() === item.toLowerCase()
                            );
                            return (
                              <s-button
                                key={item}
                                disabled={isAdded}
                                onClick={() => applyCatalogSuggestion(qIndex, item)}
                              >
                                {isAdded ? `Added: ${item}` : `+ ${item}`}
                              </s-button>
                            );
                          })}
                        </s-stack>
                      ) : null}
                    </s-stack>
                  ) : q.type === "occasion_select" ? (
                    <s-stack direction="block" gap="small-100">
                      <s-text tone="subdued">
                        Options below match against each product&apos;s &quot;Gift Occasions&quot; field in Catalog &amp; Sync.
                      </s-text>
                      {(catalogSuggestions.occasions || []).length > 0 ? (
                        <s-stack direction="inline" gap="small-100" alignItems="center">
                          <s-text tone="subdued">Catalog suggestions:</s-text>
                          {catalogSuggestions.occasions.map((item) => {
                            const isAdded = (q.options || []).some(
                              (o) => String(o.label || "").trim().toLowerCase() === item.toLowerCase()
                            );
                            return (
                              <s-button
                                key={item}
                                disabled={isAdded}
                                onClick={() => applyCatalogSuggestion(qIndex, item)}
                              >
                                {isAdded ? `Added: ${item}` : `+ ${item}`}
                              </s-button>
                            );
                          })}
                        </s-stack>
                      ) : null}
                    </s-stack>
                  ) : null}

                  <s-divider />

                  <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                    <s-text fontWeight="semibold">Options</s-text>
                    <s-button onClick={() => addOption(qIndex)}>+ Add Option</s-button>
                  </s-stack>

                  {(q.options || []).map((opt, oIndex) => (
                    <s-box key={opt.id} padding="base" borderWidth="base" borderRadius="base" background="base">
                      <s-stack direction="block" gap="small-100">
                        {q.type === "budget_range" ? (
                          <s-grid gridTemplateColumns={isMobile ? "1fr" : "2fr 1fr 1fr 1fr"} gap="base">
                            <s-text-field
                              label={`Option ${oIndex + 1} Label`}
                              autocomplete="off"
                              value={opt.label}
                              placeholder="e.g. Under $25"
                              onInput={(e) => updateOption(qIndex, oIndex, "label", e.currentTarget.value)}
                              onChange={(e) => updateOption(qIndex, oIndex, "label", e.currentTarget.value)}
                            />
                            <s-text-field
                              label="Min Price"
                              autocomplete="off"
                              value={opt.minPrice ?? ""}
                              placeholder="e.g. 0"
                              onInput={(e) => updateOption(qIndex, oIndex, "minPrice", e.currentTarget.value)}
                              onChange={(e) => updateOption(qIndex, oIndex, "minPrice", e.currentTarget.value)}
                            />
                            <s-text-field
                              label="Max Price"
                              autocomplete="off"
                              value={opt.maxPrice ?? ""}
                              placeholder="e.g. 25"
                              onInput={(e) => updateOption(qIndex, oIndex, "maxPrice", e.currentTarget.value)}
                              onChange={(e) => updateOption(qIndex, oIndex, "maxPrice", e.currentTarget.value)}
                            />
                            <ResponsiveSelect
                              isMobile={isMobile}
                              label="Branching"
                              value={opt.nextQuestionId || ""}
                              options={[
                                { value: "", label: "Default order" },
                                ...questions
                                  .filter((other) => other.id !== q.id)
                                  .map((other) => ({
                                    value: other.id,
                                    label: `Jump to Q${questions.findIndex((x) => x.id === other.id) + 1}`,
                                  })),
                              ]}
                              onChange={(val) => updateOption(qIndex, oIndex, "nextQuestionId", val)}
                            />
                          </s-grid>
                        ) : q.type === "compatibility_input" || q.type === "occasion_select" ? (
                          <s-grid gridTemplateColumns={isMobile ? "1fr" : "2fr 1fr"} gap="base">
                            <s-text-field
                              label={
                                q.type === "occasion_select"
                                  ? `Occasion ${oIndex + 1}`
                                  : `Device / Model ${oIndex + 1}`
                              }
                              autocomplete="off"
                              value={opt.label}
                              placeholder={
                                q.type === "occasion_select" ? "e.g. Birthday" : "e.g. iPhone 15"
                              }
                              onInput={(e) => updateOption(qIndex, oIndex, "label", e.currentTarget.value)}
                              onChange={(e) => updateOption(qIndex, oIndex, "label", e.currentTarget.value)}
                            />
                            <ResponsiveSelect
                              isMobile={isMobile}
                              label="Branching (Next Question)"
                              value={opt.nextQuestionId || ""}
                              options={[
                                { value: "", label: "Next: Default order" },
                                ...questions
                                  .filter((other) => other.id !== q.id)
                                  .map((other) => ({
                                    value: other.id,
                                    label: `Jump to Q${questions.findIndex((x) => x.id === other.id) + 1}`,
                                  })),
                              ]}
                              onChange={(val) => updateOption(qIndex, oIndex, "nextQuestionId", val)}
                            />
                          </s-grid>
                        ) : (
                          <s-grid gridTemplateColumns={isMobile ? "1fr" : "1fr 1fr 1fr"} gap="base">
                            <s-text-field
                              label={`Option ${oIndex + 1} Label`}
                              autocomplete="off"
                              value={opt.label}
                              placeholder="e.g. Earphones"
                              onInput={(e) => updateOption(qIndex, oIndex, "label", e.currentTarget.value)}
                              onChange={(e) => updateOption(qIndex, oIndex, "label", e.currentTarget.value)}
                            />
                            <s-text-field
                              label="Match Tags (comma-separated)"
                              autocomplete="off"
                              value={formatCommaList(opt.tags)}
                              placeholder="e.g. In-Ear, Neckband"
                              onInput={(e) =>
                                updateOption(qIndex, oIndex, "tags", parseCommaList(e.currentTarget.value))
                              }
                              onChange={(e) =>
                                updateOption(qIndex, oIndex, "tags", parseCommaList(e.currentTarget.value))
                              }
                            />
                            <ResponsiveSelect
                              isMobile={isMobile}
                              label="Branching (Next Question)"
                              value={opt.nextQuestionId || ""}
                              options={[
                                { value: "", label: "Next: Default order" },
                                ...questions
                                  .filter((other) => other.id !== q.id)
                                  .map((other) => ({
                                    value: other.id,
                                    label: `Jump to Q${questions.findIndex((x) => x.id === other.id) + 1}`,
                                  })),
                              ]}
                              onChange={(val) => updateOption(qIndex, oIndex, "nextQuestionId", val)}
                            />
                          </s-grid>
                        )}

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

            {!hasValidQuestion ? (
              <s-banner tone="warning">
                Enter at least one question text before saving this quiz.
              </s-banner>
            ) : null}

            <s-stack direction="inline" gap="base">
              <s-button
                variant="primary"
                disabled={saving || !title.trim() || !type || !hasValidQuestion}
                onClick={handleSave}
              >
                {saving ? "Saving..." : "Save Quiz"}
              </s-button>
              <s-button onClick={onCancel}>Cancel</s-button>
            </s-stack>
          </>
        )}
      </s-stack>
    </s-section>
  );
}
