import type { ButtonHTMLAttributes } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkSwitchPillProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "role" | "aria-checked" | "children"
> {
  checked: boolean;
  /** What the switch says in its current state ("AI on", "AI off"): the caller words it. */
  label: string;
}

/**
 * A switch that is a pill with its state written in it (README 6.70): the AI's hand on a
 * conversation. It is one `role="switch"` button, teal while on (the colour of the AI), and it is
 * `disabled` while the change is being saved. For a settings row use `TkSwitch`; for a table cell
 * `TkSwitchControl`.
 */
export function TkSwitchPill({ checked, label, className, ...props }: TkSwitchPillProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={cx("tk-v1-switch-pill", className)}
      data-state={checked ? "checked" : "unchecked"}
      {...props}
    >
      <span className="tk-v1-switch-pill-track" aria-hidden="true">
        <span className="tk-v1-switch-pill-thumb" />
      </span>
      <span>{label}</span>
    </button>
  );
}
