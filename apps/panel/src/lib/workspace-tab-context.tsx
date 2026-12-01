import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";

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

/** Writes some of the view's parameters (`null` removes one) on top of the tab's latest view. */
function useViewWriter(): (changes: Record<string, string | null>) => void {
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
  const write = useViewWriter();
  const raw = view[name];
  const value = allowed.find((candidate) => candidate === raw) ?? fallback;
  return [value, (next) => write({ [name]: next === fallback ? null : next })];
}

/**
 * The id of the item the page has open (a conversation, a campaign), kept in the address like
 * {@link useWorkspaceViewParam}. `null` when nothing is open. The page decides what an id it cannot
 * find means; the address is not proof that the item exists or may be seen.
 */
export function useWorkspaceViewId(name: string): [string | null, (next: string | null) => void] {
  const { view } = useWorkspaceTab();
  const write = useViewWriter();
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
  const write = useViewWriter();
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
