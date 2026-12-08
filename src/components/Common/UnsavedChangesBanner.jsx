export default function UnsavedChangesBanner({
  visible,
  saving = false,
  canSave = true,
  onSaveAndLeave,
  onDiscard,
  onKeepEditing,
}) {
  if (!visible) return null;

  return (
    <s-banner tone="warning">
      <s-stack direction="block" gap="small-100">
        <s-text>
          You have unsaved changes. Save your changes or discard them before leaving.
        </s-text>
        <s-stack direction="inline" gap="small-100">
          {onSaveAndLeave ? (
            <s-button
              variant="primary"
              disabled={saving || !canSave}
              onClick={onSaveAndLeave}
            >
              {saving ? "Saving..." : "Save & Leave"}
            </s-button>
          ) : null}
          <s-button tone="critical" disabled={saving} onClick={onDiscard}>
            Discard Changes
          </s-button>
          <s-button disabled={saving} onClick={onKeepEditing}>
            Keep Editing
          </s-button>
        </s-stack>
      </s-stack>
    </s-banner>
  );
}
