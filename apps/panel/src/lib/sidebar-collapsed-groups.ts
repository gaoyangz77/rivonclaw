/**
 * Which sidebar groups a person has collapsed, remembered in this browser only. Storing the
 * collapsed ones (not the expanded ones) keeps a group that is new to the sidebar, or to this
 * person's role, expanded at first. Blocked or unavailable storage (a private window) leaves the
 * sidebar on its default and nothing is remembered. So does a stored value this code cannot read
 * (edited by hand, written by another version): browser storage is outside the app's control, and a
 * convenience must never keep the whole shell from rendering.
 */
const KEY_PREFIX = "tkc.panel.sidebar.collapsedGroups.";

function keyFor(userId: string | null): string {
  return KEY_PREFIX + (userId ?? "guest");
}

export function readCollapsedSidebarGroups(userId: string | null): readonly string[] {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(keyFor(userId));
  } catch {
    return [];
  }
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
}

export function writeCollapsedSidebarGroups(userId: string | null, groupIds: readonly string[]): void {
  try {
    window.localStorage.setItem(keyFor(userId), JSON.stringify(groupIds));
  } catch {
    // Storage is unavailable: the choice lasts until the page reloads.
  }
}
