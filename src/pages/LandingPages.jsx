import { useCallback, useEffect, useRef, useState } from "react";
import LandingPageList from "../components/LandingPages/LandingPageList";
import LandingPageForm from "../components/LandingPages/LandingPageForm";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";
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
    <s-page
      heading="Marketing Landing Pages"
      subtitle="Create dedicated quiz landing pages for your ad campaigns."
    >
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
              <s-heading>Landing Pages</s-heading>
              <s-text tone="subdued">Create dedicated quiz landing pages for your ad campaigns.</s-text>
            </s-stack>
          </s-stack>
          <s-stack direction="inline" gap="small">
            <s-button
              variant="secondary"
              icon="question-circle"
              onClick={() => setShowHelp((v) => !v)}
            >
              How to use
            </s-button>
            <s-button variant="primary" icon="refresh" loading={refreshing} onClick={loadData}>
              Refresh
            </s-button>
            {!showForm ? (
              <s-button
                variant="primary"
                onClick={() => {
                  setEditingPage(null);
                  setDeletingPage(null);
                  setShowForm(true);
                }}
              >
                Create Landing Page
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
      {showHelp ? (
        <s-box paddingBlockEnd="base">
          <s-banner
            heading="Ad Campaign Landing Pages"
            tone="info"
            dismissible
            onDismiss={() => setShowHelp(false)}
          >
            <s-stack direction="block" gap="small-100">
              <s-text>
                <strong>1. Built for Paid Traffic:</strong> Send Facebook, Instagram, and Google Ads clicks to an interactive discovery page instead of a generic product page.
              </s-text>
              <s-text>
                <strong>2. Copy &amp; Launch:</strong> Click Copy ad URL on any active page and paste it directly into your ad campaign destination URL.
              </s-text>
            </s-stack>
          </s-banner>
        </s-box>
      ) : null}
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
                  setEditingPage(null);
                  setIsDirty(false);
                })
              }
            >
              Back to Landing Pages
            </s-button>
          </s-box>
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
    </s-page>
  );
}
