import { useId, type HTMLAttributes, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { TkCheckbox } from "./Checkbox.js";
import { TkCollapsible } from "./Collapsible.js";
import "./tk-v1.css";
import { TkHoverTip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkCheckGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** The group's name ("Shop tools"). Clicking it opens and closes the group. */
  label: string;
  /** "2/13": how many of the group's items are ticked. */
  count?: string;
  /** Every item is ticked. */
  checked: boolean;
  /** Some, not all, items are ticked. */
  indeterminate?: boolean;
  /** The group's checkbox ticks or clears every item at once. */
  onCheckedChange: (checked: boolean) => void;
  /** The accessible name of the group's checkbox ("Select all in Shop tools"), worded by the caller. */
  checkboxLabel: string;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  /** `TkCheckGroupItem`s. */
  children: ReactNode;
}

/**
 * A group of options with its own tri-state checkbox in the header and a count (README 6.69): the
 * tools a scene may use, listed by category. The header opens and closes the items. For a flat set
 * of options use `TkOptionGrid`; for a list of statements with state icons `TkCheckList`.
 */
export function TkCheckGroup({
  label,
  count,
  checked,
  indeterminate = false,
  onCheckedChange,
  checkboxLabel,
  expanded,
  onExpandedChange,
  className,
  children,
  ...props
}: TkCheckGroupProps) {
  const regionId = useId();
  return (
    <div className={cx("tk-v1-check-group", className)} {...props}>
      <div className="tk-v1-check-group-header">
        <TkCheckbox
          hideLabel
          label={checkboxLabel}
          checked={checked}
          indeterminate={indeterminate}
          onChange={onCheckedChange}
        />
        <button
          type="button"
          className="tk-v1-check-group-toggle"
          aria-expanded={expanded}
          aria-controls={regionId}
          onClick={() => onExpandedChange(!expanded)}
        >
          <ChevronRight size={12} className="tk-v1-check-group-chevron" aria-hidden="true" />
          <span className="tk-v1-check-group-name">{label}</span>
        </button>
        {count ? <span className="tk-v1-check-group-count">{count}</span> : null}
      </div>
      <TkCollapsible id={regionId} open={expanded}>
        <div className="tk-v1-check-group-items">{children}</div>
      </TkCollapsible>
    </div>
  );
}

export interface TkCheckGroupItemProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** A tooltip: what the option is. */
  title?: string;
  /** Ticked but no longer offered: the label is struck through and quiet. It can still be cleared. */
  unavailable?: boolean;
}

/** One option of a `TkCheckGroup`. */
export function TkCheckGroupItem({
  label,
  checked,
  onChange,
  title,
  unavailable = false,
}: TkCheckGroupItemProps) {
  return (
    <TkHoverTip
      as="div"
      className={cx("tk-v1-check-group-item", unavailable && "tk-v1-check-group-item-unavailable")}
      label={title}
    >
      <TkCheckbox label={label} checked={checked} onChange={onChange} />
    </TkHoverTip>
  );
}
