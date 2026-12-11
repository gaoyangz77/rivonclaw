import { useEffect, useState, type ReactNode } from "react";
import "./tk-v1.css";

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
  className,
}: TkCellStackProps) {
  return (
    <span className={cx("tk-v1-cell-stack", className)}>
      <span className="tk-v1-cell-stack-primary">{primary}</span>
      {secondary ? (
        <span className="tk-v1-cell-stack-secondary" title={secondaryTitle}>
          {secondary}
        </span>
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
  /** With `onOpen`, the whole cell is a button named by this text. */
  openLabel?: string;
  onOpen?: () => void;
}

/** A person in a table row: avatar, name and a detail line, optionally one button that opens them. */
export function TkPersonCell({ name, detail, avatarSrc, openLabel, onOpen }: TkPersonCellProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  useEffect(() => {
    setAvatarFailed(false);
  }, [avatarSrc]);
  const content = (
    <>
      <span className="tk-v1-person-avatar" aria-hidden="true">
        {avatarSrc && !avatarFailed ? (
          <img src={avatarSrc} alt="" onError={() => setAvatarFailed(true)} />
        ) : (
          <span>{name.slice(0, 1).toUpperCase()}</span>
        )}
      </span>
      <TkCellStack primary={name} secondary={detail} />
    </>
  );
  return onOpen ? (
    <button
      type="button"
      className="tk-v1-person-cell"
      title={openLabel}
      aria-label={openLabel}
      onClick={onOpen}
    >
      {content}
    </button>
  ) : (
    <span className="tk-v1-person-cell">{content}</span>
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
