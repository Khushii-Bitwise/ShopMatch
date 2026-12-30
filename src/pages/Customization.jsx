import { useEffect, useState } from "react";
import StorefrontCustomizer from "../components/QuizBuilder/StorefrontCustomizer";
import StorefrontPreview from "../components/QuizBuilder/StorefrontPreview";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";
import { useIsMobile } from "../hooks/useIsMobile";

export default function Customization({ api, onNavigate }) {
  const isMobile = useIsMobile();
  const [schema, setSchema] = useState([]);
  const [settings, setSettings] = useState({});
  const [savedSettings, setSavedSettings] = useState({});
  const [quiz, setQuiz] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.getStorefrontSettings(), api.getQuizzes()])
      .then(([settingsRes, quizzesRes]) => {
        if (!active) return;
        setSchema(settingsRes.schema || []);
        setSettings(settingsRes.settings || {});
        setSavedSettings(settingsRes.settings || {});
        const list = quizzesRes.quizzes || [];
        if (list.length > 0) {
          setQuiz(list[0]);
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [api]);

  const handleChange = (key, value) => {
    setSuccessMessage("");
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccessMessage("");
    try {
      const res = await api.updateStorefrontSettings(settings);
      setSettings(res.settings || settings);
      setSavedSettings(res.settings || settings);
      setSuccessMessage("Storefront customization saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setError("");
    setSuccessMessage("");
    try {
      const res = await api.resetStorefrontSettings();
      setSettings(res.settings || {});
      setSavedSettings(res.settings || {});
      setSuccessMessage("Storefront customization reset to defaults.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const isDirty = JSON.stringify(settings) !== JSON.stringify(savedSettings);

  return (
    <s-page heading="Storefront Customization">
      <s-box paddingBlockEnd="base">
        <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
          <s-stack direction="inline" alignItems="center" gap="small">
            <s-button
              variant="tertiary"
              icon="arrow-left"
              accessibilityLabel="Back to Dashboard"
              onClick={() => onNavigate?.("/app")}
            />
            <s-stack direction="block" gap="small-100">
              <s-heading>Storefront Customization</s-heading>
              <s-text tone="subdued">Customize the floating launcher button and assistant modal appearance.</s-text>
            </s-stack>
          </s-stack>
        </s-stack>
      </s-box>

      {error ? (
        <StatusBanner tone="critical" message={error} onDismiss={() => setError("")} />
      ) : null}

      {successMessage ? (
        <StatusBanner
          tone="success"
          message={successMessage}
          onDismiss={() => setSuccessMessage("")}
        />
      ) : null}

      <s-grid gridTemplateColumns={isMobile ? "1fr" : "1fr 1fr"} gap="base" alignItems="start">
        <StorefrontCustomizer
          schema={schema}
          settings={settings}
          onChange={handleChange}
          onSave={handleSave}
          onReset={handleReset}
          saving={saving}
          dirty={isDirty}
        />

        <StorefrontPreview quiz={quiz} settings={settings} />
      </s-grid>
    </s-page>
  );
}
