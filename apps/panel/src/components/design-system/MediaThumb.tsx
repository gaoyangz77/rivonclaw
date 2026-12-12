import { createElement, type HTMLAttributes, type ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** The class of a `video` shown large in a dialog (README 6.70): full width, rounded, quiet fill. */
export const tkMediaPlayerClass = "tk-v1-media-player";

/** The class of the link or button around a `TkMediaFrame`: it takes the frame's size and clips it. */
export const tkMediaLinkClass = "tk-v1-media-link";

export interface TkMediaThumbProps extends HTMLAttributes<HTMLElement> {
  /** `a` opens a picture, `button` plays a video, `span` is the stand-in for one that is missing. */
  as?: "a" | "button" | "span";
  href?: string;
  target?: string;
  rel?: string;
  type?: "button";
  /** A play mark over the picture: the thumbnail opens a video. */
  play?: boolean;
  /** The length of a video, already formatted ("0:32"). */
  duration?: string;
  /** The stand-in for evidence that is hidden or gone: not clickable. */
  placeholder?: boolean;
  children?: ReactNode;
}

/**
 * A 48px thumbnail of a photo or video a buyer sent as evidence (README 6.70). It is the link or
 * button that opens the evidence; the picture is its child. In privacy mode or after a failed load
 * the caller renders the `placeholder` variant instead.
 */
export function TkMediaThumb({
  as = "span",
  play = false,
  duration,
  placeholder = false,
  className,
  children,
  ...props
}: TkMediaThumbProps) {
  return createElement(
    as,
    {
      className: cx("tk-v1-media-thumb", placeholder && "tk-v1-media-thumb-placeholder", className),
      ...props,
    },
    children,
    play ? (
      <span className="tk-v1-media-thumb-play" aria-hidden="true">
        &#9654;
      </span>
    ) : null,
    duration ? <span className="tk-v1-media-thumb-duration">{duration}</span> : null,
  );
}

export interface TkMediaFrameProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
}

/**
 * The frame around a picture or video inside a message (README 6.70). It has a quiet fill while the
 * media loads and clips to rounded corners; its size comes from the media's own dimensions, which
 * the caller passes as the runtime `style` (width, height).
 */
export function TkMediaFrame({ className, children, ...props }: TkMediaFrameProps) {
  return (
    <span className={cx("tk-v1-media-frame", className)} {...props}>
      {children}
    </span>
  );
}
