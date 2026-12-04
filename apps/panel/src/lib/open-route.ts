/**
 * Opens a Panel route from anywhere. App passes `onNavigate` to almost no page, so a page must not
 * rely on a prop for this: App listens for this event.
 *
 * `view` opens the page at one of its own views (the tab named in its address); names the route
 * does not list in `viewParams` are dropped.
 */
export function openPanelRoute(path: string, view?: Record<string, string>): void {
  window.dispatchEvent(new CustomEvent("rivonclaw:open-route", { detail: { path, view } }));
}
