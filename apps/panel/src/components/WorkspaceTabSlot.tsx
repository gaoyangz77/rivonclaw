import { memo, useCallback, useMemo, type ComponentType } from "react";
import { LayoutGroup } from "motion/react";
import { WorkspaceTabProvider } from "../lib/workspace-tab-context.js";

const EMPTY_VIEW: Readonly<Record<string, string>> = {};

export interface WorkspaceTabSlotProps {
  tabId: string;
  active: boolean;
  view?: Readonly<Record<string, string>>;
  canMutateTab?: boolean;
  onSetView: (tabId: string, view: Record<string, string>) => void;
  onSetDirty: (tabId: string, dirty: boolean) => void;
  component: ComponentType<any>;
  onNavigate?: (path: string) => void;
  onRequestLogout?: () => void;
}

/**
 * Memoized workspace tab boundary that stabilizes `WorkspaceTabProvider`
 * context value and callbacks per `tabId` so unrelated `App` re-renders do not
 * cascade into inactive or unchanged tabs.
 */
export const WorkspaceTabSlot = memo(function WorkspaceTabSlot({
  tabId,
  active,
  view,
  canMutateTab = true,
  onSetView,
  onSetDirty,
  component: Page,
  onNavigate,
  onRequestLogout,
}: WorkspaceTabSlotProps) {
  const resolvedView = view ?? EMPTY_VIEW;

  const setView = useCallback(
    (nextView: Record<string, string>) => {
      if (canMutateTab) onSetView(tabId, nextView);
    },
    [canMutateTab, onSetView, tabId],
  );

  const setDirty = useCallback(
    (dirty: boolean) => {
      if (canMutateTab) onSetDirty(tabId, dirty);
    },
    [canMutateTab, onSetDirty, tabId],
  );

  const value = useMemo(
    () => ({
      tabId,
      active,
      view: resolvedView,
      setView,
      setDirty,
    }),
    [tabId, active, resolvedView, setView, setDirty],
  );

  const page =
    onNavigate !== undefined || onRequestLogout !== undefined ? (
      <Page onNavigate={onNavigate} onRequestLogout={onRequestLogout} />
    ) : (
      <Page />
    );

  // Visited tabs stay mounted behind <Activity mode="hidden">, so two tabs can hold the same
  // shared indicator at once. A layout group per tab keeps every `layoutId` inside its own tab: an
  // indicator never measures, or flies to, its twin in another tab.
  return (
    <LayoutGroup id={tabId}>
      <WorkspaceTabProvider value={value}>{page}</WorkspaceTabProvider>
    </LayoutGroup>
  );
});
