import { useCallback, useMemo, useRef, type ReactNode } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useEntityStore } from "../store/EntityStoreProvider.js";
import { canSeeRoute } from "../lib/permission-scope.js";
import { SECTION_VIEW_PARAM } from "../lib/data-page.js";
import {
  useWorkspaceTab,
  useWorkspaceViewWriter,
  WorkspaceTabProvider,
} from "../lib/workspace-tab-context.js";
import { TkPageFrame, TkPageHeader, TkTabs } from "./design-system/index.js";

/** One entry of the data page's single tab row. */
export interface DataPageView {
  /** Unique in the page. */
  id: string;
  label: string;
  /** The value of the section's `viewParam` this entry stands for (absent: the section has one entry). */
  view?: string;
  /** Scopes that each unlock the entry (any one is enough); absent = everyone who opens the page. */
  scopes?: readonly string[];
  buttonProps?: { "data-tutorial-id": string };
}

/**
 * A former page. It keeps its content and its data; the page shows its views as entries of the one
 * tab row, driven by the same view parameter the former page already read.
 */
export interface DataPageSection {
  id: string;
  /** What the page header says while this section shows (the former page's own subtitle). */
  description: string;
  /** Attributes of the header while this section shows: recording and end-to-end tests find it by its id as before. */
  headerProps: { "data-tutorial-id": string };
  /** Attributes of the tab row while this section shows. */
  tabsProps?: { "data-tutorial-id": string };
  /** The view parameter the former page reads for its own tab; absent when it has no tabs. */
  viewParam?: string;
  /** The value of `viewParam` the former page shows when the address has none (left out of the address). */
  defaultView?: string;
  /** Every view parameter the former page keeps in the address; dropped when the person leaves it. */
  params: readonly string[];
  views: readonly DataPageView[];
  /** Header actions of the section (a refresh button the former page kept in its header). */
  actions?: ReactNode;
}

/**
 * One page per business line for the numbers that used to sit on separate pages: a page header, one
 * row of tabs and the content of the former page the active tab belongs to.
 *
 * The row lists the views of every former page in order. Which former page is on screen is part of
 * the address (`section`, the route's default left out); inside it the former page's own view
 * parameter picks the entry, so old addresses and links keep opening the same view. Leaving a former
 * page drops the view parameters of all of them, so one page's `view` is never read by another.
 *
 * An entry the person's scopes do not unlock does not exist for them: it is not in the row, and an
 * address that names it shows the first entry they may see. With one entry left there is no row.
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
  /** Renders the former page that is showing. */
  children: (sectionId: string) => ReactNode;
}) {
  const { t } = useTranslation();
  const user = useEntityStore().currentUser;
  const workspaceTab = useWorkspaceTab();
  const { view } = workspaceTab;
  const write = useWorkspaceViewWriter();

  const visible = sections
    .map((section) => ({
      section,
      views: section.views.filter((entry) => canSeeRoute(entry, user)),
    }))
    .filter((candidate) => candidate.views.length > 0);
  const fallback = visible.find((candidate) => candidate.section.id === defaultSection) ?? visible[0];
  const current = fallback
    ? (visible.find((candidate) => candidate.section.id === view[SECTION_VIEW_PARAM]) ?? fallback)
    : undefined;
  const currentSectionId = current?.section.id ?? defaultSection;
  const fallbackSectionId = fallback?.section.id ?? defaultSection;

  // Hosted former pages may write their own view parameters via workspaceTab.setView(...);
  // keep non-default `section` pinned via a stable callback so effect deps on `setView` never loop.
  const sectionPinRef = useRef({
    setView: workspaceTab.setView,
    currentSectionId,
    fallbackSectionId,
  });
  sectionPinRef.current = {
    setView: workspaceTab.setView,
    currentSectionId,
    fallbackSectionId,
  };
  const setSectionView = useCallback((nextView: Record<string, string>) => {
    const { setView, currentSectionId: activeSection, fallbackSectionId: defaultId } =
      sectionPinRef.current;
    setView(
      activeSection === defaultId
        ? nextView
        : { ...nextView, [SECTION_VIEW_PARAM]: activeSection },
    );
  }, []);
  const sectionTabContext = useMemo(
    () => ({
      ...workspaceTab,
      setView: setSectionView,
    }),
    [workspaceTab, setSectionView],
  );

  if (visible.length === 0 || !fallback || !current) return null;
  const { section } = current;
  const entry =
    (section.viewParam && current.views.find((candidate) => candidate.view === view[section.viewParam!])) ||
    current.views.find((candidate) => candidate.view === section.defaultView) ||
    current.views[0]!;

  const select = (id: string) => {
    const target = visible.flatMap((candidate) =>
      candidate.views.map((item) => ({ item, section: candidate.section })),
    ).find((candidate) => candidate.item.id === id);
    if (!target || target.item.id === entry.id) return;
    const changes: Record<string, string | null> = {};
    if (target.section.id !== section.id) {
      for (const candidate of sections) for (const name of candidate.params) changes[name] = null;
      changes[SECTION_VIEW_PARAM] = target.section.id === fallback.section.id ? null : target.section.id;
    }
    if (target.section.viewParam) {
      changes[target.section.viewParam] =
        target.item.view === target.section.defaultView ? null : (target.item.view ?? null);
    }
    write(changes);
  };

  const items = visible.flatMap((candidate) => candidate.views);

  return (
    <TkPageFrame>
      <TkPageHeader
        {...section.headerProps}
        title={title}
        description={section.description}
        actions={section.actions}
      />
      {items.length > 1 && (
        <TkTabs
          {...section.tabsProps}
          label={t("dataPage.tabsLabel")}
          value={entry.id}
          onChange={select}
          items={items.map((item) => ({
            id: item.id,
            label: item.label,
            buttonProps: item.buttonProps,
          }))}
        />
      )}
      <WorkspaceTabProvider value={sectionTabContext}>
        {children(section.id)}
      </WorkspaceTabProvider>
    </TkPageFrame>
  );
});
