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
import LandingPageList from "../components/LandingPages/LandingPageList";
import LandingPageForm from "../components/LandingPages/LandingPageForm";
import StatusBanner from "../components/Common/StatusBanner";
import UnsavedChangesBanner from "../components/Common/UnsavedChangesBanner";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";

export default function LandingPages({ api, shop, onNavigate }) {
  const [landingPages, setLandingPages] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [editingPage, setEditingPage] = useState(null);
  const [deletingPage, setDeletingPage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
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

  const loadData = useCallback(async () => {
    setRefreshing(true);
    try {
      const [lpRes, quizRes] = await Promise.all([
        api.getLandingPages(),
        api.getQuizzes(),
      ]);
      setLandingPages(lpRes.landingPages || []);
      setQuizzes((quizRes.quizzes || []).filter((q) => q.isActive));
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
    } finally {
      setRefreshing(false);
    }
  }, [api]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSave(payload) {
    setSaving(true);
    try {
      if (editingPage?._id) {
        await api.updateLandingPage(editingPage._id, payload);
        setBanner({ tone: "success", message: "Landing page updated!" });
        window.shopify?.toast?.show?.("Landing page updated!");
      } else {
        await api.createLandingPage(payload);
        setBanner({ tone: "success", message: "New landing page created!" });
        window.shopify?.toast?.show?.("New landing page created!");
      }
      setShowForm(false);
      setEditingPage(null);
      setIsDirty(false);
      clearPendingLeave();
      await loadData();
      return true;
    } catch (err) {
      setBanner({ tone: "critical", message: err.message });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingPage?._id) return;
    setDeleting(true);
    try {
      await api.deleteLandingPage(deletingPage._id);
      setBanner({ tone: "success", message: `Deleted "${deletingPage.title}".` });
      setDeletingPage(null);
      await loadData();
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
                  Landing Pages
                </Text>
                <Text variant="bodyMd" tone="subdued">
                  Create dedicated quiz landing pages for your ad campaigns.
                </Text>
              </BlockStack>
            </InlineStack>
            <InlineStack gap="200" blockAlign="center">
              <Button
                variant="secondary"
                icon={QuestionCircleIcon}
                onClick={() => setShowHelp(true)}
              >
                How to use
              </Button>
              <Button
                variant="secondary"
                icon={RefreshIcon}
                loading={refreshing}
                onClick={loadData}
              >
                Refresh
              </Button>
              {!showForm ? (
                <Button
                  variant="primary"
                  icon={PlusCircleIcon}
                  onClick={() => {
                    setEditingPage(null);
                    setDeletingPage(null);
                    setShowForm(true);
                  }}
                >
                  Create Landing Page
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
                  setEditingPage(null);
                  setIsDirty(false);
                })
              }
            >
              Back to Landing Pages
            </Button>
          </Box>
          <LandingPageForm
            key={editingPage?._id || "new"}
            initialPage={editingPage}
            quizzes={quizzes}
            saving={saving}
            onSave={handleSave}
            onDirtyChange={setIsDirty}
            onRegisterSave={(fn) => {
              saveRef.current = fn;
            }}
            onCancel={() =>
              requestLeave(() => {
                setShowForm(false);
                setEditingPage(null);
                setIsDirty(false);
              })
            }
          />
        </>
      ) : (
        <>
          {deletingPage ? (
            <s-section heading="Confirm Landing Page Deletion">
              <s-stack direction="block" gap="base">
                <s-banner tone="warning">
                  Are you sure you want to delete &quot;{deletingPage.title}&quot;? Ad traffic to this URL will stop working.
                </s-banner>
                <s-stack direction="inline" gap="base">
                  <s-button
                    variant="primary"
                    tone="critical"
                    disabled={deleting}
                    onClick={handleConfirmDelete}
                  >
                    {deleting ? "Deleting..." : "Yes, Delete Page"}
                  </s-button>
                  <s-button disabled={deleting} onClick={() => setDeletingPage(null)}>
                    Cancel
                  </s-button>
                </s-stack>
              </s-stack>
            </s-section>
          ) : null}

          <LandingPageList
            landingPages={landingPages}
            shop={shop}
            onCreateNew={() => {
              setEditingPage(null);
              setDeletingPage(null);
              setShowForm(true);
            }}
            onEdit={(page) => {
              setEditingPage(page);
              setDeletingPage(null);
              setShowForm(true);
            }}
            onDelete={(page) => setDeletingPage(page)}
          />
        </>
      )}
      </BlockStack>

      <Modal
        open={showHelp}
        onClose={() => setShowHelp(false)}
        title="How to use"
        primaryAction={{
          content: "Got it",
          onAction: () => setShowHelp(false),
        }}
      >
        <Modal.Section>
          <BlockStack gap="300">
            <BlockStack gap="100">
              <Text variant="bodyMd" fontWeight="semibold">
                1. Create a Campaign Landing Page
              </Text>
              <Text variant="bodySm" tone="subdued">
                Link any active quiz, add your ad headline, and pick a campaign source (Facebook, Google Ads, Instagram).
              </Text>
            </BlockStack>
            <Divider />
            <BlockStack gap="100">
              <Text variant="bodyMd" fontWeight="semibold">
                2. Copy &amp; Paste Ad URL
              </Text>
              <Text variant="bodySm" tone="subdued">
                Use &quot;Copy ad URL&quot; in your ad destination link to track views, quiz completions, orders, and revenue.
              </Text>
            </BlockStack>
          </BlockStack>
        </Modal.Section>
      </Modal>
    </Page>
  );
}
