import { fireEvent, screen } from "@testing-library/react";

/**
 * The text of the portal tooltip an element shows on focus, or null when it shows none
 * (README 6.8 replaced the native `title` bubble). `clipped` stands in for an ellipsis: jsdom has
 * no layout, so a tip that only opens on cut-off text needs the element to look cut off.
 */
export function tooltipTextOf(element: HTMLElement, { clipped = false } = {}): string | null {
  const before = new Set(screen.queryAllByRole("tooltip"));
  if (clipped) {
    Object.defineProperty(element, "scrollWidth", {
      configurable: true,
      value: element.clientWidth + 1,
    });
  }
  fireEvent.focus(element);
  const opened = screen.queryAllByRole("tooltip").filter((tip) => !before.has(tip));
  const text = opened.at(-1)?.textContent ?? null;
  fireEvent.blur(element);
  return text;
}
