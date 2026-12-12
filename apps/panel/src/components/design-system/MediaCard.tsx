import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkMediaCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** What the media is (`IMAGE`, `VIDEO`); kept as a `data-kind` attribute for the caller's tests. */
  kind?: string;
  /** The 40px thumbnail: a picture, or an icon for a video. */
  thumb: ReactNode;
  /** The file's name; a long one ends with an ellipsis. */
  name: ReactNode;
  /** A quiet line under the name: kind and size. */
  meta?: ReactNode;
  /** The button's own word at the end of the row ("Preview" / "Collapse"), worded by the caller. */
  actionLabel: ReactNode;
  expanded: boolean;
  onToggle: () => void;
  /** The full-size picture or video, shown while `expanded`. */
  children?: ReactNode;
}

/**
 * A picture or video inside a rich-text document, drawn as one compact row (README 6.68): thumbnail,
 * name, kind and size, and a button that opens the full-size media under the row. The document
 * stores only a reference, so a full-bleed picture would misrepresent it and bury the text around
 * it. For a media that is missing use `TkInset dashed`.
 */
export function TkMediaCard({
  kind,
  thumb,
  name,
  meta,
  actionLabel,
  expanded,
  onToggle,
  className,
  children,
  ...props
}: TkMediaCardProps) {
  return (
    <figure className={cx("tk-v1-media-card", className)} data-kind={kind} {...props}>
      <button
        type="button"
        className="tk-v1-media-card-row"
        aria-expanded={expanded}
        onClick={onToggle}
      >
        <span className="tk-v1-media-card-thumb">{thumb}</span>
        <span className="tk-v1-media-card-text">
          <span className="tk-v1-media-card-name">{name}</span>
          {meta ? <span className="tk-v1-media-card-meta">{meta}</span> : null}
        </span>
        <span className="tk-v1-media-card-action">{actionLabel}</span>
      </button>
      {expanded ? <div className="tk-v1-media-card-preview">{children}</div> : null}
    </figure>
  );
}

/** Class of the rich-text editor's root, for `MDXEditor`'s `className`. */
export const TK_RICH_EDITOR_CLASS = "tk-v1-rich-editor";
/** Class of its editable area, for `MDXEditor`'s `contentEditableClassName`. */
export const TK_RICH_EDITOR_CONTENT_CLASS = "tk-v1-rich-editor-content";
