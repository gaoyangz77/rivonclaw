import { useId, useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { TkCollapsible } from "./Collapsible.js";
import { TkBadge } from "./Primitives.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkDisclosureProps {
  /** The trigger's text, worded by the caller; it may change with the state ("Show more" / "Show less"). */
  label: string;
  /** A quiet phrase after the label: what is inside ("5 rules"). */
  hint?: string;
  /** A number or short value shown as a badge inside the trigger ("3", "-"). Part of the one button. */
  count?: ReactNode;
  /** Controlled state. Give `onOpenChange` with it. */
  open?: boolean;
  /** Initial state when `open` is not given (default closed). */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: ReactNode;
}

/**
 * "Show more" in place (README 6.33): one button that opens and closes a `TkCollapsible`, with the
 * `aria-expanded` / `aria-controls` pair and the chevron looked after. Replaces a native
 * `<details>`. For content the seller may skip (an explanation, detail rows, rarely used
 * settings); not for a choice between views (`TkTabs`) and not for a floating panel (`TkPopover`).
 * The content is indented under the label.
 */
export function TkDisclosure({
  label,
  hint,
  count,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
}: TkDisclosureProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const regionId = useId();

  function toggle() {
    if (controlledOpen === undefined) setUncontrolledOpen(!open);
    onOpenChange?.(!open);
  }

  return (
    <div className={cx("tk-v1-disclosure", className)}>
      <button
        type="button"
        className="tk-v1-disclosure-trigger"
        aria-expanded={open}
        aria-controls={regionId}
        onClick={toggle}
      >
        <ChevronRight size={14} className="tk-v1-disclosure-chevron" aria-hidden="true" />
        <span>{label}</span>
        {count !== undefined && count !== null ? <TkBadge tone="neutral">{count}</TkBadge> : null}
        {hint ? <span className="tk-v1-disclosure-hint">{hint}</span> : null}
      </button>
      <TkCollapsible id={regionId} open={open}>
        <div className="tk-v1-disclosure-body">{children}</div>
      </TkCollapsible>
    </div>
  );
}
