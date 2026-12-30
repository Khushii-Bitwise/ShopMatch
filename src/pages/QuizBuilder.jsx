import { useCallback, useEffect, useRef, useState } from "react";
import {
  Banner,
  BlockStack,
  Box,
  Button,
  Card,
  Divider,
  InlineStack,
  Modal,
  Page,
  Text,
} from "@shopify/polaris";
import {
  ArrowLeftIcon,
  PlusCircleIcon,
  QuestionCircleIcon,
  RefreshIcon,
} from "@shopify/polaris-icons";
import QuizList from "../components/QuizBuilder/QuizList";
import QuizForm from "../components/QuizBuilder/QuizForm";
import QuizPreview from "../components/QuizBuilder/QuizPreview";
import StatusBanner from "../components/Common/StatusBanner";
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
  const [guideModalOpen, setGuideModalOpen] = useState(false);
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
    <Page>
      <BlockStack gap="500">
        <Box paddingBlockEnd="200">
          <InlineStack align="space-between" blockAlign="center" gap="400" wrap>
            <InlineStack gap="300" blockAlign="center">
              <Button
                variant="tertiary"
                icon={ArrowLeftIcon}
                accessibilityLabel="Back to Dashboard"
                onClick={() => guardedNavigate("/app")}
              />
              <BlockStack gap="100">
                <Text variant="headingXl" as="h1" fontWeight="bold">
                  Quizzes
                </Text>
                <Text variant="bodyMd" tone="subdued">
                  Build interactive product finder and compatibility quizzes.
                </Text>
              </BlockStack>
            </InlineStack>
            <InlineStack gap="200" blockAlign="center">
              <Button
                variant="secondary"
                icon={QuestionCircleIcon}
                onClick={() => setGuideModalOpen(true)}
              >
                How to Build a Quiz
              </Button>
              <Button
                variant="secondary"
                icon={RefreshIcon}
                loading={refreshing}
                onClick={loadQuizzes}
              >
                Refresh
              </Button>
              {!showForm && !previewQuiz ? (
                <Button
                  variant="primary"
                  icon={PlusCircleIcon}
                  onClick={() => {
                    setEditingQuiz(null);
                    setDeletingQuiz(null);
                    setShowForm(true);
                  }}
                >
                  Create Quiz
                </Button>
              ) : null}
            </InlineStack>
          </InlineStack>
        </Box>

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
            <Box>
              <Button
                variant="tertiary"
                icon={ArrowLeftIcon}
                onClick={() =>
                  requestLeave(() => {
                    setShowForm(false);
                    setEditingQuiz(null);
                    setIsDirty(false);
                  })
                }
              >
                Back to Quizzes
              </Button>
            </Box>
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
              <Card padding="400">
                <BlockStack gap="300">
                  <Text variant="headingMd" as="h2" fontWeight="semibold">
                    Confirm Quiz Deletion
                  </Text>
                  <Banner tone="warning">
                    Are you sure you want to delete &quot;{deletingQuiz.title}&quot;? This action cannot be undone.
                  </Banner>
                  <InlineStack gap="200">
                    <Button
                      variant="primary"
                      tone="critical"
                      loading={deleting}
                      disabled={deleting}
                      onClick={handleConfirmDelete}
                    >
                      {deleting ? "Deleting..." : "Yes, Delete Quiz"}
                    </Button>
                    <Button disabled={deleting} onClick={() => setDeletingQuiz(null)}>
                      Cancel
                    </Button>
                  </InlineStack>
                </BlockStack>
              </Card>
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
      </BlockStack>

      <Modal
        open={guideModalOpen}
        onClose={() => setGuideModalOpen(false)}
        title="How to Build a Quiz"
        primaryAction={{
          content: "Got it",
          onAction: () => setGuideModalOpen(false),
        }}
      >
        <Modal.Section>
          <BlockStack gap="300">
            <BlockStack gap="100">
              <Text variant="bodyMd" fontWeight="semibold">
                1. Quiz Details
              </Text>
              <Text variant="bodySm" tone="subdued">
                Enter a title, choose the quiz type (Product Finder, Gift Finder, or Compatibility), and keep it Active to publish.
              </Text>
            </BlockStack>

            <Divider />

            <BlockStack gap="100">
              <Text variant="bodyMd" fontWeight="semibold">
                2. Match Tags (For Match Score)
              </Text>
              <Text variant="bodySm" tone="subdued">
                Add comma-separated tags on each option (e.g. In-Ear, Neckband) that match your synced product tags in Catalog &amp; Sync.
              </Text>
            </BlockStack>

            <Divider />

            <BlockStack gap="100">
              <Text variant="bodyMd" fontWeight="semibold">
                3. Budget, Compatibility &amp; Gift Questions
              </Text>
              <Text variant="bodySm" tone="subdued">
                Use &quot;Budget Range (Price Filter)&quot; for Min/Max price, &quot;Compatibility Check&quot; for Compatible With, and &quot;Gift Occasion&quot; for Gift Occasions in Catalog &amp; Sync.
              </Text>
            </BlockStack>

            <Divider />

            <BlockStack gap="100">
              <Text variant="bodyMd" fontWeight="semibold">
                4. Branching &amp; Preview
              </Text>
              <Text variant="bodySm" tone="subdued">
                Optionally jump to a specific question per answer, then save and click Preview to test live Match Scores.
              </Text>
            </BlockStack>
          </BlockStack>
        </Modal.Section>
      </Modal>
    </Page>
  );
}
