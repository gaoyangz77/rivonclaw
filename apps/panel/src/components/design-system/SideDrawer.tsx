import type { HTMLAttributes, ReactNode } from "react";
import { X } from "lucide-react";
import { TkIconButton, TkPanel, TkPanelBody, TkPanelHeader } from "./Primitives.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkSideDrawerProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
  /** Names the drawer for assistive technology (it is a complementary landmark). */
  "aria-label": string;
  /** The drawer's heading. */
  title: ReactNode;
  /** The close button's accessible name. */
  closeLabel: string;
  onClose: () => void;
  /** The drawer's one scroll region. */
  children: ReactNode;
}

/**
 * A drawer that covers the trailing edge of the surface it sits in (README 6.74): the editor of a
 * collaboration inside the collaboration's own dialog. It is absolutely placed against the nearest
 * positioned ancestor (a `TkModal` is one), full height and at most 440px wide, over a raised
 * `TkPanel` of header (title, close) and one scrolling body. It is not a modal of its own: the
 * dialog it belongs to keeps the focus trap and Escape. For a drawer in the viewport corner use
 * `TkCornerDrawer`; for a detail beside a record use `TkModalPanes`.
 */
export function TkSideDrawer({
  title,
  closeLabel,
  onClose,
  children,
  className,
  ...props
}: TkSideDrawerProps) {
  return (
    <TkPanel
      as="aside"
      variant="raised"
      padding="none"
      className={cx("tk-v1-side-drawer", className)}
      {...props}
    >
      <TkPanelHeader
        headingLevel={2}
        title={title}
        actions={
          <TkIconButton label={closeLabel} variant="ghost" size="sm" onClick={onClose}>
            <X size={16} aria-hidden="true" />
          </TkIconButton>
        }
      />
      <TkPanelBody scroll>{children}</TkPanelBody>
    </TkPanel>
  );
}
