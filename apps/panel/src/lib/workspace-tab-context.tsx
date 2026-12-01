import { createContext, useContext, type ReactNode } from "react";

interface WorkspaceTabContextValue {
  tabId: string;
  active: boolean;
  view: Readonly<Record<string, string>>;
  setView: (view: Record<string, string>) => void;
  setDirty: (dirty: boolean) => void;
}

const WorkspaceTabContext = createContext<WorkspaceTabContextValue | null>(null);

export function WorkspaceTabProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: WorkspaceTabContextValue;
}) {
  return <WorkspaceTabContext value={value}>{children}</WorkspaceTabContext>;
}

export function useWorkspaceTab(): WorkspaceTabContextValue {
  const value = useContext(WorkspaceTabContext);
  if (!value) throw new Error("Workspace page must be inside WorkspaceTabProvider");
  return value;
}

/**
 * One of the page's own view choices (which tab of the page is showing), kept in the address so a
 * link, a reload or the browser's Back shows the same view. The route lists the name in its
 * `viewParams`; the fallback is the page's default view and is left out of the address. A value the
 * page does not know (a stale or hand-edited link) reads as the fallback.
 *
 * A page that changes two of its parameters at once writes them with one `setView` instead.
 */
export function useWorkspaceViewParam<T extends string>(
  name: string,
  allowed: readonly T[],
  fallback: T,
): [T, (next: T) => void] {
  const { view, setView } = useWorkspaceTab();
  const raw = view[name];
  const value = allowed.find((candidate) => candidate === raw) ?? fallback;
  const set = (next: T) => {
    const { [name]: _replaced, ...rest } = view;
    setView(next === fallback ? rest : { ...rest, [name]: next });
  };
  return [value, set];
}

/**
 * The id of the item the page has open (a conversation, a campaign), kept in the address like
 * {@link useWorkspaceViewParam}. `null` when nothing is open. The page decides what an id it cannot
 * find means; the address is not proof that the item exists or may be seen.
 */
export function useWorkspaceViewId(name: string): [string | null, (next: string | null) => void] {
  const { view, setView } = useWorkspaceTab();
  const set = (next: string | null) => {
    const { [name]: _replaced, ...rest } = view;
    setView(next ? { ...rest, [name]: next } : rest);
  };
  return [view[name] || null, set];
}
