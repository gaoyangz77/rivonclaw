import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkMasterDetailProps extends HTMLAttributes<HTMLDivElement> {
  /** The narrow column: usually a navigation panel holding a `TkSelectableList`. */
  master: ReactNode;
  /** The wide column: the content of whatever is selected in the master. */
  children: ReactNode;
}

/**
 * A narrow master column beside a wide detail column. Below the medium breakpoint the columns
 * stack, master first. The component owns only the geometry; the master slot brings its own
 * surface (`TkPanel`) and landmark, so the same layout serves navigation lists and plain lists.
 */
export function TkMasterDetail({ master, children, className, ...props }: TkMasterDetailProps) {
  return (
    <div className={cx("tk-v1-master-detail", className)} {...props}>
      <div className="tk-v1-master-detail-master">{master}</div>
      <div className="tk-v1-master-detail-detail">{children}</div>
    </div>
  );
}
