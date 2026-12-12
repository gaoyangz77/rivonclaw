import { createElement, type HTMLAttributes } from "react";
import "./tk-v1.css";

/** The class of a visually hidden element, for one that is not a `TkVisuallyHidden` (a file `input`). */
export const tkVisuallyHiddenClass = "tk-v1-visually-hidden";

export type TkVisuallyHiddenElement = "span" | "small" | "div" | "p" | "h1" | "h2" | "h3";

export interface TkVisuallyHiddenProps extends HTMLAttributes<HTMLElement> {
  /** Element to render. Defaults to `span`; a page title that only a screen reader reads is an `h1`. */
  as?: TkVisuallyHiddenElement;
}

/**
 * Text that a screen reader reads and the eye does not see: the name of an icon-only control, the
 * "Actions" heading of a table column that holds only buttons, the page title of a screen whose
 * header is a graphic. It takes no room (1px, absolutely positioned) and keeps its place in the
 * accessibility tree. Use `hidden` or `display: none` for what nobody should read.
 */
export function TkVisuallyHidden({ as = "span", className, children, ...props }: TkVisuallyHiddenProps) {
  return createElement(
    as,
    { ...props, className: className ? `${tkVisuallyHiddenClass} ${className}` : tkVisuallyHiddenClass },
    children,
  );
}
