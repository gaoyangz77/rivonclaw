import { useEffect } from "react";
import { getHost } from "../host/index.js";
import type { HostEventName } from "../host/host-adapter.js";
import type { SidebarFetchedCountKey } from "../lib/sidebar-counts.js";
import { useEntityStore } from "../store/EntityStoreProvider.js";

/** Events that arrive in bursts (a conversation, then its message, then its summary) read once. */
const REFRESH_DEBOUNCE_MS = 500;
/** How often the counts without a change event are read again while the window is in view. */
const SLOW_POLL_MS = 5 * 60 * 1000;

/**
 * Which host events change which count. After-sale requests, bad reviews and Campaign attention have no event, so the
 * slow timer and a return to the window keep those honest.
 */
const REFRESH_EVENTS: Readonly<Record<SidebarFetchedCountKey, readonly HostEventName[]>> = {
  csConversations: ["cs-conversation-changed", "cs-escalation-event"],
  afterSales: [],
  badReviews: [],
  affiliateWorkbenchSamples: ["affiliate-workbench-changed", "affiliate-work-item-changed"],
  affiliateWorkbenchMessages: ["affiliate-workbench-changed", "affiliate-work-item-changed"],
  affiliateWorkbenchEscalations: ["affiliate-escalation-changed"],
  affiliateCampaignAttention: [],
};

/**
 * Keeps the sidebar's counts (`entityStore.sidebarCounts`) fresh for a signed-in viewer. `keys` are
 * the counts of the routes the sidebar shows, so a viewer never triggers a read of a page they
 * cannot open. A read happens when the viewer or the set of keys changes, when a matching host
 * event arrives, when the window comes back into view, and on a slow timer for the sources
 * without events. Everything lands in one debounced batch.
 *
 * A read that fails is logged with its source and leaves that badge absent; the others go on.
 */
export function useSidebarCounts(keys: readonly SidebarFetchedCountKey[], userId: string | null) {
  const { sidebarCounts } = useEntityStore();
  const keySignature = keys.join(",");

  // Nothing read for one account belongs on the screen of the next.
  useEffect(() => () => sidebarCounts.clear(), [sidebarCounts, userId]);

  useEffect(() => {
    const wanted = (keySignature ? keySignature.split(",") : []) as SidebarFetchedCountKey[];
    if (!userId || wanted.length === 0) return;

    const pending = new Set<SidebarFetchedCountKey>();
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function flush() {
      timer = undefined;
      const batch = [...pending];
      pending.clear();
      const failures = await sidebarCounts.refresh(batch);
      for (const { key, error } of failures) {
        console.error(`[sidebar-counts] could not read the "${key}" count`, error);
      }
    }

    function schedule(batch: readonly SidebarFetchedCountKey[]) {
      // A window out of view reads everything again when it returns (below).
      if (document.hidden) return;
      for (const key of batch) pending.add(key);
      if (timer == null) timer = setTimeout(() => void flush(), REFRESH_DEBOUNCE_MS);
    }

    const scheduleAll = () => schedule(wanted);
    const onVisibilityChange = () => {
      if (!document.hidden) scheduleAll();
    };

    const host = getHost();
    const unsubscribes = wanted.flatMap((key) =>
      REFRESH_EVENTS[key].map((event) => host.events.subscribe(event, () => schedule([key]))),
    );
    // Desktop emits a snapshot on every connection, reconnects included: events missed while the
    // stream was down are made up for here.
    unsubscribes.push(host.events.subscribe("entity-snapshot", scheduleAll));
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", scheduleAll);

    const polled = wanted.filter((key) => REFRESH_EVENTS[key].length === 0);
    const interval = polled.length > 0 ? setInterval(() => schedule(polled), SLOW_POLL_MS) : undefined;

    scheduleAll();

    return () => {
      for (const unsubscribe of unsubscribes) unsubscribe();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", scheduleAll);
      if (interval != null) clearInterval(interval);
      if (timer != null) clearTimeout(timer);
    };
  }, [sidebarCounts, userId, keySignature]);
}
