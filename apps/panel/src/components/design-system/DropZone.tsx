import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkDropZoneProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** The mark above the title, usually a 22px icon. */
  icon: ReactNode;
  /** What to do ("Drop a file here"); while `busy`, what is happening ("Reading the file"). */
  title: ReactNode;
  /** One sentence under the title: which files, how many. */
  description?: ReactNode;
  /** The one button that picks a file the other way: a secondary `TkButton`. */
  action?: ReactNode;
  /** A last quiet line: the accepted formats (".xlsx · .csv"). */
  hint?: ReactNode;
  /** A file is being dragged over the area. */
  dragging?: boolean;
  /** The file is being read: the area dims and shows the progress cursor. */
  busy?: boolean;
}

/**
 * The area a file is dropped on (README 6.56), with the button that opens the file picker as the
 * other way in. The caller owns the drag handlers and the hidden input; this part owns the look of
 * the idle, dragging and busy states. For a file field inside a form use a plain field instead.
 */
export function TkDropZone({
  icon,
  title,
  description,
  action,
  hint,
  dragging = false,
  busy = false,
  className,
  ...props
}: TkDropZoneProps) {
  return (
    <div
      className={cx(
        "tk-v1-drop-zone",
        dragging && "tk-v1-drop-zone-dragging",
        busy && "tk-v1-drop-zone-busy",
        className,
      )}
      aria-busy={busy || undefined}
      {...props}
    >
      <span className="tk-v1-drop-zone-icon" aria-hidden="true">
        {icon}
      </span>
      <div className="tk-v1-drop-zone-copy">
        <h3>{title}</h3>
        {description ? <p>{description}</p> : null}
      </div>
      {action}
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}
