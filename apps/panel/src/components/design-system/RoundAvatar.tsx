import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkRoundAvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** The person's name; its first letter shows when there is no picture. */
  name: string;
  /** `sm` 34px (a card head), `md` 42px (a record's title bar). */
  size?: "sm" | "md";
  /** The picture, an `img` that fills the circle. Without it the first letter of `name` shows. */
  children?: ReactNode;
  /** With `openLabel`, the avatar is one button that opens the person (a hover ring says so). */
  onOpen?: () => void;
  /** The text a screen reader says for the open button, worded by the caller. */
  openLabel?: string;
}

/**
 * A person as a circle (README 6.64): the picture, or their initial on an accent tint. It is
 * decorative (`aria-hidden`); the name next to it is what a screen reader hears. To open the person,
 * wrap it in a `button` the caller labels.
 */
export function TkRoundAvatar({
  name,
  size = "sm",
  className,
  children,
  onOpen,
  openLabel,
  ...props
}: TkRoundAvatarProps) {
  const initial = name.trim().slice(0, 1).toUpperCase() || "?";
  const avatar = (
    <span
      className={cx("tk-v1-round-avatar", `tk-v1-round-avatar-${size}`, className)}
      aria-hidden="true"
      {...props}
    >
      {children ?? initial}
    </span>
  );
  if (!onOpen) return avatar;
  return (
    <button
      type="button"
      className="tk-v1-avatar-button"
      title={openLabel}
      aria-label={openLabel}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onOpen();
      }}
    >
      {avatar}
    </button>
  );
}
