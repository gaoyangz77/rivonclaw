import { useEffect, useLayoutEffect, useRef } from "react";
import { getHost } from "../../host/index.js";

/**
 * Backend push events arrive every few seconds on busy accounts, so lists revalidate at most
 * every 15 s after a push; the manual refresh button stays immediate.
 */
export const AFFILIATE_LIST_PUSH_REFRESH_MIN_INTERVAL_MS = 15_000;

const PUSH_COALESCE_MS = 250;

export type AffiliateWorkbenchRefreshSource = "workbench" | "proposal" | "workItem";

const SOURCE_EVENTS = {
  workbench: "affiliate-workbench-changed",
  proposal: "affiliate-action-proposal-changed",
  workItem: "affiliate-work-item-changed",
} as const satisfies Record<AffiliateWorkbenchRefreshSource, string>;

const DEFAULT_SOURCES: ReadonlyArray<AffiliateWorkbenchRefreshSource> = ["workbench", "proposal"];

export interface AffiliateWorkbenchRefreshOptions {
  /** Which push events trigger a refresh. Default: workbench + proposal. */
  sources?: ReadonlyArray<AffiliateWorkbenchRefreshSource>;
  /** Refresh when the window regains focus or the page becomes visible. Default: true. */
  refreshOnFocus?: boolean;
  /**
   * Minimum time between two fires. The first trigger after a quiet period fires after the usual
   * 250 ms coalesce; triggers within the interval after a fire collapse into one trailing fire at
   * the end of the interval. Default 0: coalesce only.
   */
  minIntervalMs?: number;
}

/** UI-only fact changes must never enter the Desktop Agent dispatcher. */
export function useAffiliateWorkbenchRefresh(
  onRefresh: () => void,
  relationshipId?: string | null,
  options: AffiliateWorkbenchRefreshOptions = {},
): void {
  const { sources = DEFAULT_SOURCES, refreshOnFocus = true, minIntervalMs = 0 } = options;
  const sourcesKey = sources.join("|");
  // Tab switches change the refresh targets, not the SSE subscription. Replaying
  // the cached snapshot on each new subscription would refetch the newly opened tab twice.
  const refreshRef = useRef(onRefresh);
  useLayoutEffect(() => { refreshRef.current = onRefresh; }, [onRefresh]);
  useEffect(() => {
    const activeSources = sourcesKey === "" ? [] : (sourcesKey.split("|") as AffiliateWorkbenchRefreshSource[]);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastFiredAt: number | undefined;
    const schedule = () => {
      if (document.hidden) {
        return;
      }
      if (timer != null) return;
      const untilIntervalEnds =
        minIntervalMs > 0 && lastFiredAt != null ? lastFiredAt + minIntervalMs - Date.now() : 0;
      timer = setTimeout(() => {
        timer = undefined;
        if (document.hidden) {
          return;
        }
        lastFiredAt = Date.now();
        refreshRef.current();
      }, Math.max(PUSH_COALESCE_MS, untilIntervalEnds));
    };
    const onVisible = () => {
      if (!document.hidden) schedule();
    };
    if (refreshOnFocus) {
      document.addEventListener("visibilitychange", onVisible);
      window.addEventListener("focus", schedule);
    }
    const onChange = (payload: unknown) => {
      const change = payload as {
        creatorRelationshipId?: string;
        proposal?: { creatorRelationshipId?: string | null };
        workItem?: { creatorRelationshipId?: string | null };
      } | null;
      const changedRelationshipId =
        change?.creatorRelationshipId ??
        change?.proposal?.creatorRelationshipId ??
        change?.workItem?.creatorRelationshipId;
      if (relationshipId && changedRelationshipId !== relationshipId) return;
      schedule();
    };
    const unsubscribers = activeSources.map((source) =>
      getHost().events.subscribe(SOURCE_EVENTS[source], onChange),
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
      for (const unsubscribe of unsubscribers) unsubscribe();
      unsubscribeSnapshot();
      if (refreshOnFocus) {
        document.removeEventListener("visibilitychange", onVisible);
        window.removeEventListener("focus", schedule);
      }
      if (timer != null) clearTimeout(timer);
    };
  }, [relationshipId, sourcesKey, refreshOnFocus, minIntervalMs]);
}
