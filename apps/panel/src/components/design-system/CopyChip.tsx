import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Copy } from "lucide-react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkCopyChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** `neutral` for a value to copy, `muted` for a system id, `accent` for the id the platform knows. */
  tone?: "neutral" | "muted" | "accent";
  /** What the chip says (the value, or "Copy ID"); it is cut with an ellipsis when the row is narrow. */
  children: ReactNode;
}

/**
 * A small pill that copies a value when pressed (README 6.64): a platform id, a record number, a
 * handle. The caller owns the clipboard call and the toast; the chip is the look and the icon. Give
 * it an `aria-label` naming what is copied and a `title` for the state ("Copied").
 */
export function TkCopyChip({ tone = "neutral", className, children, ...props }: TkCopyChipProps) {
  return (
    <button
      type="button"
      className={cx("tk-v1-copy-chip", `tk-v1-copy-chip-${tone}`, className)}
      {...props}
    >
      <Copy size={13} aria-hidden="true" />
      <span>{children}</span>
    </button>
  );
}
