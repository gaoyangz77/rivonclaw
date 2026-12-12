import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import "./tk-v1.css";
import { useTitleAsTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkCopyChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /**
   * `neutral` for a value to copy, `muted` for a system id, `accent` for the id the platform knows;
   * `plain` is the id as text in a table cell or a line, with the icon after it and no pill.
   */
  tone?: "neutral" | "muted" | "accent" | "plain";
  /** The value was just copied: the icon becomes a check. */
  copied?: boolean;
  /** What the chip says (the value, or "Copy ID"); it is cut with an ellipsis when the row is narrow. */
  children: ReactNode;
}

/**
 * A small pill that copies a value when pressed (README 6.64): a platform id, a record number, a
 * handle. The caller owns the clipboard call and the toast; the chip is the look and the icon. Give
 * it an `aria-label` naming what is copied and a `title` for the state ("Copied"), shown in the
 * shared tooltip.
 */
export function TkCopyChip({
  tone = "neutral",
  copied = false,
  className,
  children,
  ...rest
}: TkCopyChipProps) {
  const { props, tooltip } = useTitleAsTooltip<HTMLButtonElement, typeof rest>(rest);
  return (
    <>
    <button
      type="button"
      className={cx("tk-v1-copy-chip", `tk-v1-copy-chip-${tone}`, className)}
      {...props}
    >
      {tone === "plain" ? null : copied ? (
        <Check size={13} aria-hidden="true" />
      ) : (
        <Copy size={13} aria-hidden="true" />
      )}
      <span>{children}</span>
      {tone === "plain" ? (
        copied ? (
          <Check size={12} aria-hidden="true" />
        ) : (
          <Copy size={12} aria-hidden="true" />
        )
      ) : null}
    </button>
    {tooltip}
    </>
  );
}
