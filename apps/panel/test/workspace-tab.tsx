import { useState, type ReactNode } from "react";
import { WorkspaceTabProvider } from "../src/lib/workspace-tab-context.js";

/**
 * The workspace tab a page under test lives in. It keeps the page's view (the parameters the page
 * puts in its address) the way the app shell does, so a page that opens an item or switches a tab
 * through its view behaves as it does in the app.
 */
export function TestWorkspaceTab({
  children,
  initialView = {},
  active = true,
  onView,
}: {
  children: ReactNode;
  initialView?: Record<string, string>;
  active?: boolean;
  /** Called with the view on every render: what the address would show. */
  onView?: (view: Record<string, string>) => void;
}) {
  const [view, setView] = useState(initialView);
  onView?.(view);
  return (
    <WorkspaceTabProvider value={{ tabId: "t", active, view, setView, setDirty: () => {} }}>
      {children}
    </WorkspaceTabProvider>
  );
}
