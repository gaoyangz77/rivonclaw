import { useEffect, useState } from "react";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

/**
 * Keeps the signed-in account's plan status loaded while the billing page is open: once on
 * arrival and again whenever the page becomes visible. `error` is the message of the last failed
 * load, or null; a failure never clears what an earlier load stored.
 */
export function useCopilotPlanStatus(userId: string | null): { error: string | null } {
  const entityStore = useEntityStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    function load() {
      entityStore.copilotPlan.refreshStatus().then(
        () => {
          if (!cancelled) setError(null);
        },
        (err: unknown) => {
          if (!cancelled) setError(err instanceof Error ? err.message : String(err));
        },
      );
    }
    function onVisibilityChange() {
      if (document.visibilityState === "visible") load();
    }
    load();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [entityStore, userId]);

  return { error };
}
