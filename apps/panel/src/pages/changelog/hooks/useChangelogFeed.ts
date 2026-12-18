import { useCallback, useEffect, useRef, useState } from "react";
import { useApolloClient } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { CHANGELOG_ENTRIES_QUERY } from "../../../api/changelog-queries.js";
import {
  CHANGELOG_PAGE_SIZE,
  changelogChannel,
  changelogLocale,
  type ChangelogItem,
} from "../../../lib/changelog.js";
import { useRuntimeStatus } from "../../../store/RuntimeStatusProvider.js";

function toItems(entries: readonly GQL.ChangelogEntry[]): ChangelogItem[] {
  return entries.map((entry) => ({
    id: entry.id,
    kind: entry.kind,
    area: entry.area,
    title: entry.title,
    body: entry.body,
    releasedAt: entry.releasedAt,
    reportedByViewer: entry.reportedByViewer,
  }));
}

/**
 * The changelog feed (ADR-182): the newest page of entries on open, then older pages appended on
 * demand. Entries are read-only and belong to this page alone, so they are held here as plain values
 * rather than in the entity store.
 *
 * What the browser had seen when the page opened is kept as `seenBefore` (the unseen marks of this
 * visit; null when nothing was recorded, which marks nothing). Once the first page is in, the newest
 * entry becomes the browser's last-seen mark, which clears the account menu's marker.
 */
export function useChangelogFeed() {
  const client = useApolloClient();
  const { i18n } = useTranslation();
  const runtimeStatus = useRuntimeStatus();
  const language = i18n.language;
  const [seenBefore] = useState<string | null>(
    () => runtimeStatus.appSettings.changelogLastSeenAt || null,
  );
  const [items, setItems] = useState<ChangelogItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  // A newer read (language switch, retry) makes an older one's answer stale.
  const readId = useRef(0);

  const read = useCallback(
    (after: ChangelogItem | null) => {
      const id = ++readId.current;
      return client
        .query<{ changelogEntries: GQL.ChangelogEntry[] }>({
          query: CHANGELOG_ENTRIES_QUERY,
          variables: {
            channel: changelogChannel(),
            locale: changelogLocale(language),
            first: CHANGELOG_PAGE_SIZE,
            ...(after ? { before: after.releasedAt, beforeId: after.id } : {}),
          },
          fetchPolicy: "network-only",
        })
        .then((result) => {
          if (id !== readId.current) return null;
          return toItems(result.data?.changelogEntries ?? []);
        });
    },
    [client, language],
  );

  const loadFirstPage = useCallback(() => {
    setLoading(true);
    setError(null);
    read(null)
      .then((page) => {
        if (!page) return;
        setItems(page);
        setHasMore(page.length === CHANGELOG_PAGE_SIZE);
        setLoading(false);
        const newest = page[0]?.releasedAt;
        const stored = runtimeStatus.appSettings.changelogLastSeenAt;
        if (newest && (!stored || Date.parse(newest) > Date.parse(stored))) {
          void runtimeStatus.appSettings.setChangelogLastSeenAt(newest);
        }
      })
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause : new Error(String(cause)));
        setLoading(false);
      });
  }, [read, runtimeStatus]);

  useEffect(() => {
    loadFirstPage();
    return () => {
      readId.current += 1;
    };
  }, [loadFirstPage]);

  const loadMore = useCallback(() => {
    const last = items[items.length - 1];
    if (!last || loadingMore) return;
    setLoadingMore(true);
    setError(null);
    read(last)
      .then((page) => {
        if (!page) return;
        setItems((current) => [...current, ...page]);
        setHasMore(page.length === CHANGELOG_PAGE_SIZE);
        setLoadingMore(false);
      })
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause : new Error(String(cause)));
        setLoadingMore(false);
      });
  }, [items, loadingMore, read]);

  return { items, seenBefore, hasMore, loading, loadingMore, error, loadMore, retry: loadFirstPage };
}
