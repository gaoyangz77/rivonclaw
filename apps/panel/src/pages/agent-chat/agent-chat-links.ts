/** A scheme ("https:", "mailto:", "tel:", ...) or a protocol-relative "//host" start: not a workspace path. */
const ABSOLUTE_HREF = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

function decode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    // A stray "%" the AI did not encode: it is part of the file name, not an escape.
    return text;
  }
}

/**
 * The workspace file a Markdown link in a message points at, or null when it is an ordinary web
 * link. The AI writes links to its temporary files as workspace-relative paths ("outputs/a.xlsx",
 * "./a.xlsx", "/outputs/a.xlsx", with the name percent-encoded); anything with a scheme, a
 * protocol-relative start or an in-page "#" anchor is not one. The result is what the Backend's
 * path rules start from (relative, no leading "./" or "/"); paths it still refuses, such as ones
 * with "..", are left to the Backend to refuse.
 */
export function workspaceFileFromHref(href: string): { path: string; name: string } | null {
  const target = href.trim();
  if (target === "" || target.startsWith("#") || ABSOLUTE_HREF.test(target)) return null;
  const withoutQuery = target.replace(/[?#].*$/, "");
  const path = decode(withoutQuery).replace(/^(?:\.?\/)+/, "");
  const name = path.split("/").filter(Boolean).pop();
  if (!name) return null;
  return { path, name };
}
