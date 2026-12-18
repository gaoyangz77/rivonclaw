import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkEmptyState,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
} from "../../components/design-system/index.js";
import { ChangelogIcon } from "../../components/icons.js";
import {
  filterChangelog,
  NO_CHANGELOG_FILTERS,
  type ChangelogFilters as Filters,
} from "../../lib/changelog.js";
import { ChangelogFeed } from "./components/ChangelogFeed.js";
import { ChangelogFilters } from "./components/ChangelogFilters.js";
import { useChangelogFeed } from "./hooks/useChangelogFeed.js";

/**
 * The web changelog (ADR-182): what went live, newest day first. A list page (Design System README
 * 6.19) whose pages append: "Show earlier updates" reads the next page and adds it below. The
 * filters apply to the entries read so far.
 */
export function ChangelogPage() {
  const { t } = useTranslation();
  const feed = useChangelogFeed();
  const [filters, setFilters] = useState<Filters>(NO_CHANGELOG_FILTERS);
  const visible = filterChangelog(feed.items, filters);
  const empty = !feed.loading && !feed.error && feed.items.length === 0;

  return (
    <TkPageFrame data-tutorial-id="changelog-page">
      <TkPageHeader title={t("changelog.title")} description={t("changelog.description")} />
      <TkPanel as="section" padding="none" clip>
        <TkPanelHeader title={t("changelog.panelTitle")} />
        {empty ? (
          <TkPanelBody>
            <TkEmptyState
              icon={<ChangelogIcon size={20} />}
              title={t("changelog.emptyTitle")}
              description={t("changelog.emptyDescription")}
            />
          </TkPanelBody>
        ) : (
          <>
            <ChangelogFilters filters={filters} onChange={setFilters} />
            <TkPanelBody>
              {feed.loading ? (
                <TkLoadingState size="inline" label={t("changelog.loading")} />
              ) : visible.length > 0 ? (
                <ChangelogFeed items={visible} seenBefore={feed.seenBefore} />
              ) : feed.items.length > 0 ? (
                <TkEmptyState
                  icon={<ChangelogIcon size={20} />}
                  title={t("changelog.noMatchTitle")}
                  description={t("changelog.noMatchDescription")}
                />
              ) : null}
              {feed.error ? (
                <TkAlert
                  tone="danger"
                  actions={
                    <TkButton
                      size="sm"
                      variant="secondary"
                      onClick={feed.items.length === 0 ? feed.retry : feed.loadMore}
                    >
                      {t("changelog.retry")}
                    </TkButton>
                  }
                >
                  {t("changelog.loadFailed")}
                </TkAlert>
              ) : null}
            </TkPanelBody>
            {feed.hasMore && !feed.loading ? (
              <TkPanelFooter align="center">
                <TkButton variant="secondary" loading={feed.loadingMore} onClick={feed.loadMore}>
                  {t("changelog.loadEarlier")}
                </TkButton>
              </TkPanelFooter>
            ) : null}
          </>
        )}
      </TkPanel>
    </TkPageFrame>
  );
}
