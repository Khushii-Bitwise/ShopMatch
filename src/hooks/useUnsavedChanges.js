import { useCallback, useEffect, useState } from "react";

export function useUnsavedChanges(isDirty) {
  const [pendingLeave, setPendingLeave] = useState(null);

  useEffect(() => {
    if (!isDirty || typeof window === "undefined") return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const requestLeave = useCallback(
    (action) => {
      if (!isDirty) {
        action();
        return;
      }
      setPendingLeave(() => action);
    },
    [isDirty]
  );

  const clearPendingLeave = useCallback(() => {
    setPendingLeave(null);
  }, []);

  const confirmDiscard = useCallback(() => {
    const fn = pendingLeave;
    setPendingLeave(null);
    if (typeof fn === "function") fn();
  }, [pendingLeave]);

  return {
    pendingLeave,
    requestLeave,
    clearPendingLeave,
    confirmDiscard,
  };
}
