import { useEffect } from "react";
import type { SidebarFetchedCountKey } from "../lib/sidebar-counts.js";
import { useEntityStore } from "../store/EntityStoreProvider.js";

/**
 * Reads the sidebar's counts (`entityStore.sidebarCounts`) for a signed-in viewer once per page
 * load. `keys` are the counts of the routes the sidebar shows, so a viewer never triggers a read of
 * a page they cannot open. A read happens when the viewer or the set of keys becomes known or
 * changes, and at no other time: not on host events, window focus, visibility or a timer. The
 * numbers are as of the page load; a reload shows new ones. An action on a page that changes a
 * count refreshes just that count itself (`sidebarCounts.refresh([key])`).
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

    void sidebarCounts.refresh(wanted).then((failures) => {
      for (const { key, error } of failures) {
        console.error(`[sidebar-counts] could not read the "${key}" count`, error);
      }
    });
  }, [sidebarCounts, userId, keySignature]);
}
