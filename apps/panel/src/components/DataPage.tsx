import type { ReactNode } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useEntityStore } from "../store/EntityStoreProvider.js";
import { canSeeRoute } from "../lib/permission-scope.js";
import { SECTION_VIEW_PARAM } from "../lib/data-page.js";
import { useWorkspaceTab, useWorkspaceViewWriter } from "../lib/workspace-tab-context.js";
import { TkPageFrame, TkPageHeader, TkTabs } from "./design-system/index.js";

/** One tab of a data page: a former page that now shows as the tab's content. */
export interface DataPageSection {
  id: string;
  label: string;
  /** What the page header says while this tab shows (the former page's own subtitle). */
  description: string;
  /** Attributes of the header while this tab shows: the tutorial finds the header by its id as before. */
  headerProps: { "data-tutorial-id": string };
  /** View parameters the tab's content keeps in the address; dropped when the person leaves the tab. */
  params: readonly string[];
  /** Scopes that each unlock the tab (any one is enough); absent = everyone who opens the page. */
  scopes?: readonly string[];
  /** Header actions of the tab (a refresh button the former page kept in its header). */
  actions?: ReactNode;
}

/**
 * One page per business line for the numbers that used to sit on separate pages: a page header
 * and, when the person may see more than one, a tab bar over the former pages' content.
 *
 * A tab the person's scopes do not unlock does not exist for them: it is not in the bar, and an
 * address that names it shows the default tab. With one tab left there is no bar.
 *
 * The tab is part of the address (`section`); the default tab is left out of it. Leaving a tab
 * drops the view parameters of every tab, so one tab's `view` is never read by another.
 */
export const DataPage = observer(function DataPage({
  title,
  sections,
  defaultSection,
  children,
}: {
  /** The page's name: the sidebar entry's label. */
  title: string;
  sections: readonly DataPageSection[];
  defaultSection: string;
  /** Renders the content of the tab that is showing. */
  children: (sectionId: string) => ReactNode;
}) {
  const { t } = useTranslation();
  const user = useEntityStore().currentUser;
  const { view } = useWorkspaceTab();
  const write = useWorkspaceViewWriter();

  const visible = sections.filter((section) => canSeeRoute(section, user));
  if (visible.length === 0) return null;
  const fallback = visible.find((section) => section.id === defaultSection) ?? visible[0]!;
  const active = visible.find((section) => section.id === view[SECTION_VIEW_PARAM]) ?? fallback;

  const select = (id: string) => {
    if (id === active.id) return;
    const ownParams = new Set(sections.flatMap((section) => section.params));
    write({
      ...Object.fromEntries([...ownParams].map((name) => [name, null])),
      [SECTION_VIEW_PARAM]: id === fallback.id ? null : id,
    });
  };

  return (
    <TkPageFrame>
      <TkPageHeader
        {...active.headerProps}
        title={title}
        description={active.description}
        actions={active.actions}
      />
      {visible.length > 1 && (
        <TkTabs
          label={t("dataPage.tabsLabel")}
          value={active.id}
          onChange={select}
          items={visible.map((section) => ({ id: section.id, label: section.label }))}
        />
      )}
      {children(active.id)}
    </TkPageFrame>
  );
});
