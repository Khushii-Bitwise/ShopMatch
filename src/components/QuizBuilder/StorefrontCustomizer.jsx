export default function StorefrontCustomizer({
  schema = [],
  settings = {},
  onChange,
  onSave,
  onReset,
  saving = false,
  dirty = false,
}) {
  if (!schema.length) {
    return (
      <s-section heading="Storefront Customization">
        <s-text tone="subdued">Loading customization options...</s-text>
      </s-section>
    );
  }

  const sections = schema.reduce((acc, field) => {
    const group = field.section || "General";
    if (!acc[group]) acc[group] = [];
    acc[group].push(field);
    return acc;
  }, {});

  return (
    <s-stack direction="block" gap="base">
      {Object.entries(sections).map(([sectionTitle, fields]) => (
        <s-section key={sectionTitle} heading={sectionTitle}>
          <s-stack direction="block" gap="base">
            {fields.map((field) => {
              const value = settings[field.key] ?? field.defaultValue;

              if (field.type === "select") {
                return (
                  <s-select
                    key={field.key}
                    label={field.label}
                    value={String(value)}
                    onChange={(e) => onChange(field.key, e.target.value)}
                  >
                    {(field.options || []).map((opt) => (
                      <s-option key={opt.value} value={opt.value}>
                        {opt.label}
                      </s-option>
                    ))}
                  </s-select>
                );
              }

              if (field.type === "checkbox") {
                return (
                  <s-checkbox
                    key={field.key}
                    label={field.label}
                    checked={Boolean(value)}
                    onChange={(e) => onChange(field.key, e.target.checked)}
                  />
                );
              }

              if (field.type === "color") {
                return (
                  <s-color-field
                    key={field.key}
                    label={field.label}
                    value={String(value ?? "")}
                    onInput={(e) => onChange(field.key, e.target.value)}
                  />
                );
              }

              return (
                <s-text-field
                  key={field.key}
                  label={field.label}
                  value={String(value ?? "")}
                  placeholder={field.placeholder || ""}
                  maxLength={field.maxLength}
                  onInput={(e) => onChange(field.key, e.target.value)}
                />
              );
            })}
          </s-stack>
        </s-section>
      ))}

      <s-stack direction="inline" gap="small-200">
        <s-button
          variant="primary"
          onClick={onSave}
          disabled={saving || !dirty}
        >
          {saving ? "Saving..." : "Save Settings"}
        </s-button>
        <s-button
          variant="secondary"
          onClick={onReset}
          disabled={saving}
        >
          Reset to Default
        </s-button>
      </s-stack>
    </s-stack>
  );
}
