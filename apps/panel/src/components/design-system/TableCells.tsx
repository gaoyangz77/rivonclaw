import { useEffect, useState, type ReactNode } from "react";
import "./tk-v1.css";
import { TkHoverTip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkCellStackProps {
  /** The value that is read first. */
  primary: ReactNode;
  /** One quiet line under it (a unit, a breakdown). */
  secondary?: ReactNode;
  /** A third quiet line, for a record that has both a note and a summary. */
  tertiary?: ReactNode;
  /** The full text of `secondary`, when it is cut short. */
  secondaryTitle?: string;
  /** The full text of `primary`, when it is cut short. */
  primaryTitle?: string;
  /** Keeps each line on one row, for a short value (a time, a count) in a column that shrinks to fit. */
  nowrap?: boolean;
  className?: string;
}

/**
 * A table cell of two lines: the value, and a quiet line under it (README 6.54). Use it for a
 * number with its unit or breakdown, a status with its reason, a time with its source. A plain
 * single value is just the cell's text.
 */
export function TkCellStack({
  primary,
  secondary,
  tertiary,
  secondaryTitle,
  primaryTitle,
  nowrap,
  className,
}: TkCellStackProps) {
  return (
    <span className={cx("tk-v1-cell-stack", nowrap && "tk-v1-cell-stack-nowrap", className)}>
      <TkHoverTip className="tk-v1-cell-stack-primary" label={primaryTitle} onlyWhenClipped>
        {primary}
      </TkHoverTip>
      {secondary ? (
        <TkHoverTip className="tk-v1-cell-stack-secondary" label={secondaryTitle} onlyWhenClipped>
          {secondary}
        </TkHoverTip>
      ) : null}
      {tertiary ? <span className="tk-v1-cell-stack-secondary">{tertiary}</span> : null}
    </span>
  );
}

export interface TkPersonCellProps {
  /** The name shown first. */
  name: string;
  /** The line under the name (a handle, a market). */
  detail?: string;
  /** A picture of the person; the first letter of `name` shows when it is missing or fails to load. */
  avatarSrc?: string | null;
  /**
   * The picture as an element, for a caller that loads it its own way (a cached remote image, a
   * `TkRoundAvatar`). It replaces the 36px avatar; `avatarSrc` is then ignored.
   */
  avatar?: ReactNode;
  /** With `onOpen`, the whole cell is a button named by this text. */
  openLabel?: string;
  onOpen?: () => void;
  /** Keeps the look of the opening button and opens nothing (the viewer may not open this person). */
  disabled?: boolean;
  /**
   * Keeps the name and the detail to one line each, cut with an ellipsis; the full text is the
   * hover title. For a list scanned row by row, where a long name must not make its row taller.
   * The parent caps the cell's width (`className`).
   */
  truncate?: boolean;
  /** For the parent's placement of the cell (a width cap in a column); never for its look. */
  className?: string;
}

/** A person in a table row: avatar, name and a detail line, optionally one button that opens them. */
export function TkPersonCell({
  name,
  detail,
  avatarSrc,
  avatar,
  openLabel,
  onOpen,
  disabled = false,
  truncate = false,
  className,
}: TkPersonCellProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  useEffect(() => {
    setAvatarFailed(false);
  }, [avatarSrc]);
  const content = (
    <>
      {avatar ?? (
        <span className="tk-v1-person-avatar" aria-hidden="true">
          {avatarSrc && !avatarFailed ? (
            <img src={avatarSrc} alt="" onError={() => setAvatarFailed(true)} />
          ) : (
            <span>{(Array.from(name)[0] ?? "?").toUpperCase()}</span>
          )}
        </span>
      )}
      <TkCellStack
        primary={name}
        primaryTitle={truncate ? name : undefined}
        secondary={detail}
        secondaryTitle={truncate ? detail : undefined}
      />
    </>
  );
  return onOpen ? (
    // No tip on the row itself: the name inside shows its own when cut off, and two would stack.
    <button
      type="button"
      className={cx("tk-v1-person-cell", truncate && "tk-v1-person-cell-truncate", className)}
      aria-label={openLabel}
      disabled={disabled}
      onClick={onOpen}
    >
      {content}
    </button>
  ) : (
    <span className={cx("tk-v1-person-cell", truncate && "tk-v1-person-cell-truncate", className)}>{content}</span>
  );
}

/**
 * The class contract of an avatar (README 6.54): the photo, or the first letter when there is none,
 * in a round-cornered square. Pass the result as the image's `className`; `tkAvatarFallbackClass` is the
 * extra class of the letter tile.
 */
export function tkAvatarClass(size: "lg"): string {
  return `tk-v1-avatar tk-v1-avatar-${size}`;
}

export const tkAvatarFallbackClass = "tk-v1-avatar-fallback";
