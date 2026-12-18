import { useEffect, useState } from "react";
import { useApolloClient } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { CHANGELOG_ENTRIES_QUERY } from "../api/changelog-queries.js";
import {
  CHANGELOG_UNSEEN_READ_SIZE,
  changelogChannel,
  changelogLocale,
  countUnseen,
} from "../lib/changelog.js";
import { useRuntimeStatus } from "../store/RuntimeStatusProvider.js";

/**
 * How many web changelog entries (ADR-182) went live after the newest one this browser has seen,
 * for the account menu's marker. Call it from an `observer` component.
 *
 * The newest 100 entries are read once when the signed-in viewer becomes known, as the sidebar's
 * counts are: the number is as of the page load, and a larger backlog reads "99+" on the pill. What
 * has been seen is `appSettings.changelogLastSeenAt` (the browser's localStorage, per browser).
 *
 * A browser with nothing recorded has no unseen entries: it is marked as having seen everything
 * released so far, so a first visit shows no count for the whole history. A read that fails is
 * logged with its source and shows no marker.
 */
export function useChangelogUnseenCount(userId: string | null): number {
  const client = useApolloClient();
  const { i18n } = useTranslation();
  const runtimeStatus = useRuntimeStatus();
  const lastSeenAt = runtimeStatus.appSettings.changelogLastSeenAt;
  const [releasedAts, setReleasedAts] = useState<string[]>([]);
  const language = i18n.language;

  useEffect(() => {
    if (!userId) {
      setReleasedAts([]);
      return;
    }
    let cancelled = false;
    client
      .query<{ changelogEntries: Pick<GQL.ChangelogEntry, "releasedAt">[] }>({
        query: CHANGELOG_ENTRIES_QUERY,
        variables: {
          channel: changelogChannel(),
          locale: changelogLocale(language),
          first: CHANGELOG_UNSEEN_READ_SIZE,
        },
        fetchPolicy: "network-only",
      })
      .then((result) => {
        if (!cancelled) setReleasedAts((result.data?.changelogEntries ?? []).map((e) => e.releasedAt));
      })
      .catch((error: unknown) => {
        console.error("[changelog] could not read the unseen count", error);
      });
    return () => {
      cancelled = true;
    };
  }, [client, userId, language]);

  // First visit: nothing recorded yet, so everything released so far counts as seen.
  const newest = releasedAts[0];
  useEffect(() => {
    if (!lastSeenAt && newest) void runtimeStatus.appSettings.setChangelogLastSeenAt(newest);
  }, [runtimeStatus, lastSeenAt, newest]);

  return countUnseen(releasedAts, lastSeenAt);
}
