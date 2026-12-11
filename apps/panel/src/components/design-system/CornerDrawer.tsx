import type { HTMLAttributes, ReactNode, Ref } from "react";
import { X } from "lucide-react";
import { TkIconButton, TkPanel, TkPanelBody, TkPanelFooter, TkPanelHeader } from "./Primitives.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkCornerDrawerProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
  /** Names the drawer for assistive technology (it is a complementary landmark). */
  "aria-label": string;
  /** The drawer's heading. */
  title: ReactNode;
  /** A badge beside the title (progress, a count). */
  badge?: ReactNode;
  /** One short line under the title. */
  description?: ReactNode;
  /** The close button's accessible name; the button is drawn only when `onClose` is given. */
  closeLabel?: string;
  onClose?: () => void;
  /** Rows of the drawer's body, stacked 12px apart. The body is the drawer's one scroll region. */
  children: ReactNode;
  /** The band under the body: a helper sentence and ghost buttons. Stacked 8px apart. */
  footer?: ReactNode;
  /**
   * The owner is closing the drawer: the drawer tucks back into its corner, is inert and unreachable
   * for assistive technology. The owner unmounts it after `--tk-v1-duration-drawer-out`
   * (`useTkExitPresence`).
   */
  closing?: boolean;
  /** Reaches the drawer element, for a caller that moves focus into it when it opens. */
  innerRef?: Ref<HTMLElement>;
}

/**
 * A floating, non-modal drawer anchored to the viewport's bottom-right corner (README 6.8 / 6.35):
 * the onboarding assistant. A raised `TkPanel` of header (title, badge, description, close), one
 * scrolling body and an optional footer, so it reads like every other panel and takes its insets
 * from the panel header and body contract. It grows out of the corner when it mounts and tucks back
 * in when `closing` is set. It never covers the page with a backdrop.
 *
 * Width is 416px and shrinks to the viewport (16px of air each side) on a narrow window; height
 * caps at 620px or 76% of the viewport and the body scrolls. Only one drawer belongs in the corner.
 * No copy lives here: the title, labels and rows all come from the caller.
 */
export function TkCornerDrawer({
  title,
  badge,
  description,
  closeLabel,
  onClose,
  children,
  footer,
  closing = false,
  innerRef,
  className,
  ...props
}: TkCornerDrawerProps) {
  return (
    <TkPanel
      as="aside"
      variant="raised"
      padding="none"
      innerRef={innerRef}
      className={cx("tk-v1-corner-drawer", className)}
      data-state={closing ? "closed" : "open"}
      inert={closing || undefined}
      {...props}
    >
      <TkPanelHeader
        headingLevel={2}
        title={
          <span className="tk-v1-corner-drawer-title">
            {title}
            {badge}
          </span>
        }
        description={description}
        actions={
          onClose && closeLabel ? (
            <TkIconButton label={closeLabel} variant="ghost" size="sm" onClick={onClose}>
              <X size={16} aria-hidden="true" />
            </TkIconButton>
          ) : undefined
        }
      />
      <TkPanelBody scroll className="tk-v1-corner-drawer-body">
        {children}
      </TkPanelBody>
      {footer ? <TkPanelFooter className="tk-v1-corner-drawer-footer">{footer}</TkPanelFooter> : null}
    </TkPanel>
  );
}
