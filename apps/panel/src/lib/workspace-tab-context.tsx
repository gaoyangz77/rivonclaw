import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

interface WorkspaceTabContextValue {
  tabId: string;
  active: boolean;
  view: Readonly<Record<string, string>>;
  setView: (view: Record<string, string>) => void;
  setDirty: (dirty: boolean) => void;
}

const WorkspaceTabContext = createContext<WorkspaceTabContextValue | null>(null);
/**
 * The tab's view as of its last write. A page may write two parameters in one tick, or write from
 * a callback created renders ago; each write starts from here, not from the view its render saw,
 * so one does not undo the other.
 */
const LatestViewContext = createContext<{ current: Readonly<Record<string, string>> } | null>(null);

export function WorkspaceTabProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: WorkspaceTabContextValue;
}) {
  const latestView = useRef(value.view);
  latestView.current = value.view;
  return (
    <WorkspaceTabContext value={value}>
      <LatestViewContext value={latestView}>{children}</LatestViewContext>
    </WorkspaceTabContext>
  );
}

export function useWorkspaceTab(): WorkspaceTabContextValue {
  const value = useContext(WorkspaceTabContext);
  if (!value) throw new Error("Workspace page must be inside WorkspaceTabProvider");
  return value;
}

/**
 * Whether the enclosing workspace tab is currently active (visible).
 * Defaults to `true` when rendered outside `WorkspaceTabProvider` (e.g. standalone tests).
 */
export function useIsWorkspaceTabActive(): boolean {
  const value = useContext(WorkspaceTabContext);
  return value ? value.active : true;
}

/**
 * Writes some of the view's parameters (`null` removes one) on top of the tab's latest view. For a
 * page that keeps its view in its own state and reports it here; pages with one parameter per
 * state use `useWorkspaceViewParam` / `useWorkspaceViewId` instead.
 */
export function useWorkspaceViewWriter(): (changes: Record<string, string | null>) => void {
  const { setView } = useWorkspaceTab();
  const latestView = useContext(LatestViewContext)!;
  return (changes) => {
    const next: Record<string, string> = { ...latestView.current };
    for (const [name, value] of Object.entries(changes)) {
      if (value) next[name] = value;
      else delete next[name];
    }
    if (JSON.stringify(next) === JSON.stringify(latestView.current)) return;
    latestView.current = next;
    setView(next);
  };
}

/**
 * One of the page's own view choices (which tab of the page is showing), kept in the address so a
 * link, a reload or the browser's Back shows the same view. The route lists the name in its
 * `viewParams`; the fallback is the page's default view and is left out of the address. A value the
 * page does not know (a stale or hand-edited link) reads as the fallback.
 */
export function useWorkspaceViewParam<T extends string>(
  name: string,
  allowed: readonly T[],
  fallback: T,
): [T, (next: T) => void] {
  const { view } = useWorkspaceTab();
  const write = useWorkspaceViewWriter();
  const raw = view[name];
  const value = allowed.find((candidate) => candidate === raw) ?? fallback;
  return [value, (next) => write({ [name]: next === fallback ? null : next })];
}

/**
 * Like {@link useWorkspaceViewParam}, with a local-state fallback when rendered outside
 * `WorkspaceTabProvider` (for example, standalone component tests).
 */
export function useOptionalWorkspaceViewParam<T extends string>(
  name: string,
  allowed: readonly T[],
  fallback: T,
): [T, (next: T) => void] {
  const tab = useContext(WorkspaceTabContext);
  const latestView = useContext(LatestViewContext);
  const [localValue, setLocalValue] = useState<T>(fallback);
  if (!tab || !latestView) {
    const resolvedLocal = allowed.find((candidate) => candidate === localValue) ?? fallback;
    return [resolvedLocal, setLocalValue];
  }
  const raw = tab.view[name];
  const value = allowed.find((candidate) => candidate === raw) ?? fallback;
  return [
    value,
    (next: T) => {
      const nextView: Record<string, string> = { ...latestView.current };
      if (next === fallback) delete nextView[name];
      else nextView[name] = next;
      if (JSON.stringify(nextView) === JSON.stringify(latestView.current)) return;
      latestView.current = nextView;
      tab.setView(nextView);
    },
  ];
}

/**
 * The id of the item the page has open (a conversation, a campaign), kept in the address like
 * {@link useWorkspaceViewParam}. `null` when nothing is open. The page decides what an id it cannot
 * find means; the address is not proof that the item exists or may be seen.
 */
export function useWorkspaceViewId(name: string): [string | null, (next: string | null) => void] {
  const { view } = useWorkspaceTab();
  const write = useWorkspaceViewWriter();
  return [view[name] || null, (next) => write({ [name]: next })];
}

/**
 * For a page whose view lives in a store (shared by the page's tabs, changed by live events and by
 * other pages): the address names the view once, when the page mounts, and follows the store from
 * then on.
 *
 * - `current` reads the store's view now, with `null` for a parameter at its default (nothing
 *   open, the default tab).
 * - `apply` puts the view the address names into the store when the page mounts, before the
 *   page's own effects that load data: call this hook above them.
 * - `applyLoaded` does the part that needs the page's data (opening an item that must be in the
 *   loaded list), once, when `loaded` first is true. Until then the address is left alone, so the
 *   item it names is still there to open.
 *
 * The component must be an `observer`: it re-renders, and the address follows, when the store
 * changes. What the store does with an item it cannot find (it clears the selection) shows in the
 * address the same way.
 */
export function useStoreViewInAddress({
  current,
  apply,
  applyLoaded,
  loaded = true,
}: {
  current: () => Record<string, string | null>;
  apply: (linked: Readonly<Record<string, string>>) => void;
  applyLoaded?: (linked: Readonly<Record<string, string>>) => void;
  loaded?: boolean;
}): void {
  const { view } = useWorkspaceTab();
  const write = useWorkspaceViewWriter();
  const linked = useRef(view);
  const stage = useRef<"mounting" | "loading" | "following">("mounting");
  // Read while rendering so that an observer tracks the store fields behind the view.
  const signature = JSON.stringify(current());
  useEffect(() => {
    if (stage.current === "mounting") {
      stage.current = "loading";
      apply(linked.current);
    }
    if (stage.current === "loading") {
      if (!loaded) return;
      stage.current = "following";
      applyLoaded?.(linked.current);
    }
    // Read again: the store may have just been changed above, after this render read it.
    write(current());
  }, [signature, view, loaded]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * For an item a page holds as a row of a list it loaded (it has no way to open one by id): the
 * row's id is in the address while the item is open. The id a link names is looked up in the rows
 * once they are loaded: found, the item opens; not found, the id leaves the address.
 */
export function useLoadedRowInAddress<Row>(
  name: string,
  {
    open,
    idOf,
    rows,
    loaded,
    onOpen,
  }: {
    /** The row whose detail is open, or null. */
    open: Row | null;
    idOf: (row: Row) => string;
    rows: readonly Row[];
    /** The rows are the list's answer, not its initial emptiness. */
    loaded: boolean;
    onOpen: (row: Row) => void;
  },
): void {
  const [linkedId, link] = useWorkspaceViewId(name);
  const openId = open ? idOf(open) : null;
  /** The id the address named when the page mounted, until it has been looked up. */
  const pending = useRef(open ? null : linkedId);
  // After every render: the rows are a new array each time, and each step below is a no-op once done.
  useEffect(() => {
    if (pending.current) {
      if (openId) {
        pending.current = null;
      } else if (!loaded) {
        return;
      } else {
        const row = rows.find((candidate) => idOf(candidate) === pending.current);
        pending.current = null;
        if (row) {
          onOpen(row);
          return;
        }
      }
    }
    if (linkedId !== openId) link(openId);
  });
}
