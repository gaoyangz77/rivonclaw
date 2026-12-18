import { gql } from "@apollo/client/core";

/**
 * The web changelog (ADR-182): entries released on a channel, newest first, in one language. The
 * next page starts after the last entry read: its `releasedAt` goes in `before` and its `id` in
 * `beforeId`, because backfilled entries share a release time.
 */
export const CHANGELOG_ENTRIES_QUERY = gql`
  query ChangelogEntries(
    $channel: PanelReleaseChannel!
    $locale: AppLocale!
    $before: DateTimeISO
    $beforeId: String
    $first: Int
  ) {
    changelogEntries(
      channel: $channel
      locale: $locale
      before: $before
      beforeId: $beforeId
      first: $first
    ) {
      id
      kind
      area
      title
      body
      releasedAt
      reportedByViewer
    }
  }
`;
