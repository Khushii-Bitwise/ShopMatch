import { useEffect } from "react";

export default function StatusBanner({ tone = "info", message, onDismiss, autoHideMs = 5000 }) {
  useEffect(() => {
    if (!message || !onDismiss || (tone !== "success" && tone !== "info")) {
      return undefined;
    }

    const timer = setTimeout(() => {
      onDismiss();
    }, autoHideMs);

    return () => clearTimeout(timer);
  }, [message, tone, onDismiss, autoHideMs]);

  if (!message) return null;

  return (
    <s-stack direction="inline" justifyContent="end">
      <s-box maxInlineSize="420px">
        <s-banner tone={tone} dismissible onDismiss={onDismiss}>
          {message}
        </s-banner>
      </s-box>
    </s-stack>
  );
}
