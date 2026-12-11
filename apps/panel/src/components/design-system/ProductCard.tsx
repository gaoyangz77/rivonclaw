import { useState, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { observer } from "mobx-react-lite";
import { Package } from "lucide-react";
import { resolveWebMediaSrc } from "../../lib/tk-media-url.js";
import { TkPrivate, usePrivacyMode } from "./Privacy.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** `sm` is 40px (a pick tile, an attachment line); `md` is 64px (a product card). */
export type TkProductCoverSize = "sm" | "md";

export interface TkProductCoverProps {
  /** Cover picture address. Absent, failed to load, or hidden by privacy mode: a neutral placeholder. */
  src?: string | null;
  size?: TkProductCoverSize;
  /** Replaces the default package icon in the placeholder. */
  placeholder?: ReactNode;
  className?: string;
}

/**
 * A square product cover. The picture is decorative (the title beside it names the product). While
 * privacy mode is on the picture is neither requested nor painted, the placeholder stands in.
 */
export const TkProductCover = observer(function TkProductCover({
  src,
  size = "md",
  placeholder,
  className,
}: TkProductCoverProps) {
  const privacyMode = usePrivacyMode();
  // The failure is remembered per address, so a new cover gets its own chance to load.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const shown = src && !privacyMode && src !== failedSrc ? src : null;
  return (
    <span
      className={cx("tk-v1-product-cover", `tk-v1-product-cover-${size}`, className)}
      aria-hidden="true"
    >
      {shown ? (
        <img
          className="tk-v1-product-cover-image"
          src={resolveWebMediaSrc(shown)}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(shown)}
        />
      ) : (
        (placeholder ?? <Package size={size === "md" ? 22 : 18} strokeWidth={1.75} />)
      )}
    </span>
  );
});

interface TkProductIdentity {
  /** Cover picture address (see `TkProductCover`). */
  cover?: string | null;
  title: string;
  /** Muted lines under the title (category and price, when it was fetched). */
  meta?: ReadonlyArray<ReactNode>;
}

function ProductCopy({
  title,
  meta,
  badge,
}: {
  title: string;
  meta?: ReadonlyArray<ReactNode>;
  badge?: ReactNode;
}) {
  return (
    <span className="tk-v1-product-copy">
      <span className="tk-v1-product-title-row">
        <TkPrivate className="tk-v1-product-title" title={title}>
          {title}
        </TkPrivate>
        {badge}
      </span>
      {meta?.map((line, index) => (
        <span key={index} className="tk-v1-product-meta">
          {line}
        </span>
      ))}
    </span>
  );
}

export interface TkProductCardProps
  extends TkProductIdentity, Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** `md` (default): 64px cover for a product shown on its own. `sm`: 40px cover, one tight line (an attachment). */
  size?: TkProductCoverSize;
  /** A `TkBadge` next to the title (on sale, off shelf). */
  status?: ReactNode;
  /** Trailing content, aligned to the card's bottom edge (a link, a count). */
  aside?: ReactNode;
}

/** A product shown in full: cover, title with status badge, meta lines, an optional trailing slot. */
export function TkProductCard({
  cover,
  title,
  meta,
  size = "md",
  status,
  aside,
  className,
  ...props
}: TkProductCardProps) {
  return (
    <div {...props} className={cx("tk-v1-product-card", `tk-v1-product-card-${size}`, className)}>
      <TkProductCover src={cover} size={size} />
      <ProductCopy title={title} meta={meta} badge={status} />
      {aside ? <div className="tk-v1-product-aside">{aside}</div> : null}
    </div>
  );
}

export interface TkProductChipProps
  extends TkProductIdentity, Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
  /** This product is the one picked. Exposed as `aria-pressed`. */
  pressed?: boolean;
}

/** A compact pick tile for a grid of the shop's products: cover, title, one meta line. */
export function TkProductChip({
  cover,
  title,
  meta,
  pressed = false,
  className,
  type = "button",
  ...props
}: TkProductChipProps) {
  return (
    <button
      {...props}
      type={type}
      className={cx("tk-v1-product-chip", className)}
      aria-pressed={pressed}
    >
      <TkProductCover src={cover} size="sm" />
      <ProductCopy title={title} meta={meta} />
    </button>
  );
}

export interface TkProductChipGridProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the group, e.g. "Products of this shop". */
  label: string;
}

/** Lays `TkProductChip`s out in columns of at least 210px, so it follows the width of its container. */
export function TkProductChipGrid({ label, className, ...props }: TkProductChipGridProps) {
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      className={cx("tk-v1-product-chip-grid", className)}
    />
  );
}
