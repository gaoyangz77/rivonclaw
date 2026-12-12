import { resolveWebMediaSrc } from "../../lib/tk-media-url.js";
import { Children, useId, useState, type ReactNode } from "react";
import { ChevronRight, ExternalLink, Play, Radio, Video } from "lucide-react";
import "./tk-v1.css";
import { mergeTooltipAnchor, useTkTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** `strip` is a fixed 112px tile for a row inside a card; `grid` fills a `TkMediaGrid size="grid"` cell. */
export type TkMediaTileSize = "strip" | "grid";

interface TkMediaTileBase {
  size?: TkMediaTileSize;
  /** The tile's accessible name (what it is: kind and date). */
  label: string;
  className?: string;
}

/**
 * A posted video: the whole tile is a link that opens in a new tab. Without an `href` (the platform
 * gave no page address) the tile is the same picture but not interactive, like a LIVE.
 */
export interface TkMediaVideoTileProps extends TkMediaTileBase {
  kind: "video";
  href?: string | null;
  /** Cover picture; absent, or one that fails to load, falls back to a neutral surface with a video icon. */
  cover?: string | null;
  coverAlt?: string;
  /** The formatted number shown with a play icon. */
  metric?: string;
  /** Hover / focus overlay text, e.g. "Open in TikTok". Shown only on a tile that has an `href`. */
  openLabel: string;
}

/** A LIVE: no link exists, so the tile is not interactive. */
export interface TkMediaLiveTileProps extends TkMediaTileBase {
  kind: "live";
  /** The badge, e.g. "LIVE". */
  badge: string;
  /** Main line of the tile, e.g. the date. */
  primary: string;
  /** Second line, e.g. the time. */
  secondary?: string;
  metric?: string;
  /** Why the tile cannot be opened; shown as a tooltip and read as the tile's description. */
  note?: string;
}

/** The "+N" tile that stands for the rest of a list. */
export interface TkMediaMoreTileProps extends TkMediaTileBase {
  kind: "more";
  count: number;
  /** Text under the count, e.g. "View all". */
  moreLabel: string;
  onClick: () => void;
}

export type TkMediaTileProps = TkMediaVideoTileProps | TkMediaLiveTileProps | TkMediaMoreTileProps;

function Metric({ value }: { value?: string }) {
  if (!value) return null;
  return (
    <span className="tk-v1-media-tile-scrim">
      <span className="tk-v1-media-tile-metric">
        <Play size={12} strokeWidth={2} fill="currentColor" aria-hidden="true" />
        <span>{value}</span>
      </span>
    </span>
  );
}

function VideoTile({ props, rootClass }: { props: TkMediaVideoTileProps; rootClass: string }) {
  // The failure is remembered per cover address, so a new cover gets its own chance to load.
  const [failedCover, setFailedCover] = useState<string | null>(null);
  const cover = props.cover && props.cover !== failedCover ? props.cover : null;
  const body = (
    <>
      {cover ? (
        <img
          className="tk-v1-media-tile-image"
          src={resolveWebMediaSrc(cover)}
          alt={props.coverAlt ?? ""}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedCover(cover)}
        />
      ) : (
        <Video className="tk-v1-media-tile-placeholder-icon" size={28} strokeWidth={1.5} aria-hidden="true" />
      )}
      <Metric value={props.metric} />
    </>
  );
  if (!props.href) {
    return (
      <div
        className={cx(rootClass, !cover && "tk-v1-media-tile-plain", "tk-v1-media-tile-static")}
        role="group"
        aria-label={props.label}
      >
        {body}
      </div>
    );
  }
  return (
    <a
      className={cx(rootClass, !cover && "tk-v1-media-tile-plain")}
      href={props.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={props.label}
    >
      {body}
      <span className="tk-v1-media-tile-open">
        <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
        <span>{props.openLabel}</span>
      </span>
    </a>
  );
}

function LiveTile({ props, rootClass }: { props: TkMediaLiveTileProps; rootClass: string }) {
  const noteId = useId();
  // The note shows in the shared tooltip on hover; the tile itself is no tab stop, so screen readers
  // get the note from `aria-describedby` instead.
  const { anchorProps, tooltip } = useTkTooltip({ label: props.note });
  return (
    <>
    <div
      className={cx(rootClass, "tk-v1-media-tile-plain", "tk-v1-media-tile-static")}
      role="group"
      aria-label={props.label}
      {...mergeTooltipAnchor(anchorProps, {})}
      aria-describedby={props.note ? noteId : undefined}
    >
      <span className="tk-v1-media-tile-text">
        <Radio className="tk-v1-media-tile-placeholder-icon" size={28} strokeWidth={1.5} aria-hidden="true" />
        <span className="tk-v1-media-tile-primary">{props.primary}</span>
        {props.secondary ? <span className="tk-v1-media-tile-secondary">{props.secondary}</span> : null}
      </span>
      <span className="tk-v1-media-tile-badge">{props.badge}</span>
      <Metric value={props.metric} />
      {props.note ? (
        <span id={noteId} className="tk-v1-media-tile-note" hidden>
          {props.note}
        </span>
      ) : null}
    </div>
    {tooltip}
    </>
  );
}

function MoreTile({ props, rootClass }: { props: TkMediaMoreTileProps; rootClass: string }) {
  return (
    <button
      type="button"
      className={cx(rootClass, "tk-v1-media-tile-more")}
      aria-label={props.label}
      onClick={props.onClick}
    >
      <span className="tk-v1-media-tile-more-count">+{props.count}</span>
      <span className="tk-v1-media-tile-more-label">
        {props.moreLabel}
        <ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" />
      </span>
    </button>
  );
}

/**
 * A posted video or LIVE as a 9:16 tile. The tile is always 9:16; `size` only picks the width.
 * A video is a link, a LIVE is not interactive (TikTok gives no replay link), `more` is a button.
 * All visible text arrives through props.
 */
export function TkMediaTile(props: TkMediaTileProps) {
  const rootClass = cx(
    "tk-v1-media-tile",
    `tk-v1-media-tile-${props.size ?? "strip"}`,
    props.className,
  );
  switch (props.kind) {
    case "video":
      return <VideoTile props={props} rootClass={rootClass} />;
    case "live":
      return <LiveTile props={props} rootClass={rootClass} />;
    case "more":
      return <MoreTile props={props} rootClass={rootClass} />;
  }
}

export interface TkMediaGridProps {
  /** `strip` wraps fixed 112px tiles; `grid` fills the width with tiles of at least 160px. */
  size?: TkMediaTileSize;
  /** Names the list, e.g. "Posts". */
  label: string;
  children: ReactNode;
  className?: string;
}

/** Lays `TkMediaTile`s out as a list; each child becomes one list item. */
export function TkMediaGrid({ size = "strip", label, children, className }: TkMediaGridProps) {
  return (
    <ul className={cx("tk-v1-media-grid", `tk-v1-media-grid-${size}`, className)} aria-label={label}>
      {Children.toArray(children).map((child, index) => (
        <li key={index} className="tk-v1-media-grid-item">
          {child}
        </li>
      ))}
    </ul>
  );
}
