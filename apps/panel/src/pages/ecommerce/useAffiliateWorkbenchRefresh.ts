import { useEffect, useLayoutEffect, useRef } from "react";
import { getHost } from "../../host/index.js";

/** UI-only fact changes must never enter the Desktop Agent dispatcher. */
export function useAffiliateWorkbenchRefresh(
  onRefresh: () => void,
  relationshipId?: string | null,
): void {
  // Tab switches change the refresh targets, not the SSE subscription. Replaying
  // the cached snapshot on each new subscription would refetch the newly opened tab twice.
  const refreshRef = useRef(onRefresh);
  useLayoutEffect(() => { refreshRef.current = onRefresh; }, [onRefresh]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      if (document.hidden) {
        return;
      }
      if (timer != null) return;
      timer = setTimeout(() => {
        timer = undefined;
        if (document.hidden) {
          return;
        }
        refreshRef.current();
      }, 250);
    };
    const onVisible = () => {
      if (!document.hidden) schedule();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", schedule);
    const onChange = (payload: unknown) => {
      const change = payload as {
        creatorRelationshipId?: string;
        proposal?: { creatorRelationshipId?: string | null };
      } | null;
      const changedRelationshipId =
        change?.creatorRelationshipId ?? change?.proposal?.creatorRelationshipId;
      if (relationshipId && changedRelationshipId !== relationshipId) return;
      schedule();
    };
    const unsubscribe = getHost().events.subscribe("affiliate-workbench-changed", onChange);
    const unsubscribeProposal = getHost().events.subscribe(
      "affiliate-action-proposal-changed",
      onChange,
    );
    // Desktop emits a snapshot on every SSE connection, including reconnects, and the web host
    // after a dropped connection came back. Proposal events missed while disconnected must not
    // leave a stale modal. Both replay the latest snapshot to a new subscriber: that replay is the
    // state this mount has just read, not a reconnect, so it schedules nothing.
    let subscribing = true;
    const unsubscribeSnapshot = getHost().events.subscribe("entity-snapshot", () => {
      if (!subscribing) schedule();
    });
    subscribing = false;
    return () => {
      unsubscribe();
      unsubscribeProposal();
      unsubscribeSnapshot();
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", schedule);
      if (timer != null) clearTimeout(timer);
    };
  }, [relationshipId]);
}
