import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { TkPrivate } from "./Privacy.js";
import { X } from "lucide-react";
import { TkModal } from "./Overlays.js";
import { TkIconButton } from "./Primitives.js";
import "./tk-v1.css";
import { mergeTooltipAnchor, useTkTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkProductSummaryProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** A small line above the product ("Product", "Applied for"). */
  label?: ReactNode;
  /** The picture: a `TkProductSummaryCover`. */
  cover: ReactNode;
  /** The whole card opens the product detail (hover tint, pointer). */
  interactive?: boolean;
  /** No product is known yet: a dashed card that says so. */
  missing?: boolean;
  /** No frame of its own: the product sits inside a card that already has one (a chat card). */
  bare?: boolean;
  as?: "article" | "div";
  /** A hook for the parent's layout rules on the column that holds the product's lines. */
  bodyClassName?: string;
  /** The product's own lines: `TkProductSummaryTitle`, a meta row, further facts. */
  children: ReactNode;
}

/**
 * A product named inside another record (README 6.66): the sample a creator asked for, the product
 * of a collaboration, the product a message talks about. Larger than `TkProductCard`: an 88px
 * cover with an optional enlarge control, a two-line title, a row of chips and further facts.
 * Layout inside a tight parent (a chat card, a table cell) belongs to that parent's stylesheet.
 */
export function TkProductSummary({
  label,
  cover,
  interactive = false,
  missing = false,
  bare = false,
  as: Element = "article",
  bodyClassName,
  className,
  children,
  ...props
}: TkProductSummaryProps) {
  return (
    <Element
      className={cx(
        "tk-v1-product-summary",
        label ? "tk-v1-product-summary-labelled" : false,
        interactive && "tk-v1-product-summary-interactive",
        missing && "tk-v1-product-summary-missing",
        bare && "tk-v1-product-summary-bare",
        className,
      )}
      {...props}
    >
      {label ? <div className="tk-v1-product-summary-label">{label}</div> : null}
      {cover}
      <div className={cx("tk-v1-product-summary-body", bodyClassName)}>{children}</div>
    </Element>
  );
}

export interface TkProductSummaryCoverProps extends Omit<HTMLAttributes<HTMLElement>, "onClick"> {
  /** The picture, an `img` that fills the cover. Absent: a neutral placeholder. */
  children?: ReactNode;
  /** With `enlargeLabel`, the cover is a button that opens the picture full size (zoom-in cursor). */
  onEnlarge?: ButtonHTMLAttributes<HTMLButtonElement>["onClick"];
  /** What a screen reader says for the enlarge button, worded by the caller. */
  enlargeLabel?: string;
}

export function TkProductSummaryCover({
  children,
  onEnlarge,
  enlargeLabel,
  className,
  ...props
}: TkProductSummaryCoverProps) {
  const classes = cx(
    "tk-v1-product-summary-cover",
    !children && "tk-v1-product-summary-cover-empty",
    className,
  );
  const { anchorProps, tooltip } = useTkTooltip({ label: onEnlarge ? enlargeLabel : undefined });
  if (onEnlarge) {
    return (
      <>
        <button
          type="button"
          className={cx(classes, "tk-v1-product-summary-cover-button")}
          aria-label={enlargeLabel}
          onClick={onEnlarge}
          {...mergeTooltipAnchor(anchorProps, {})}
        >
          {children}
        </button>
        {tooltip}
      </>
    );
  }
  return (
    <div className={classes} aria-hidden={children ? undefined : "true"} {...props}>
      {children}
    </div>
  );
}

export interface TkProductSummaryTitleProps {
  /** The title is seller text: privacy mode masks it. False for a placeholder phrase. */
  sensitive?: boolean;
  className?: string;
  children: ReactNode;
}

/** The product's name, cut after two lines. */
export function TkProductSummaryTitle({
  sensitive = true,
  className,
  children,
}: TkProductSummaryTitleProps) {
  return (
    <TkPrivate
      as="div"
      sensitive={sensitive}
      className={cx("tk-v1-product-summary-title", className)}
    >
      {children}
    </TkPrivate>
  );
}

export interface TkProductGalleryThumb {
  key: string;
  /** What the thumbnail is, for a screen reader ("Image 2"). */
  label: string;
  selected: boolean;
  onSelect: () => void;
  /** The picture, an `img`. */
  image: ReactNode;
}

export interface TkProductGalleryProps {
  /** The large picture, an `img`; absent: a neutral placeholder. */
  primary?: ReactNode;
  /** With `enlargeLabel`, the large picture is a button that opens it full size. */
  onEnlarge?: () => void;
  enlargeLabel?: string;
  /** Further pictures; the strip shows only with two or more. */
  thumbs?: readonly TkProductGalleryThumb[];
  className?: string;
}

/** The pictures of one product: one large, a strip of small ones to pick from (README 6.66). */
export function TkProductGallery({
  primary,
  onEnlarge,
  enlargeLabel,
  thumbs = [],
  className,
}: TkProductGalleryProps) {
  const primaryClass = cx("tk-v1-product-gallery-primary", !primary && "tk-v1-product-gallery-empty");
  return (
    <div className={cx("tk-v1-product-gallery", className)}>
      {primary && onEnlarge ? (
        <button type="button" className={primaryClass} aria-label={enlargeLabel} onClick={onEnlarge}>
          {primary}
        </button>
      ) : (
        <div className={primaryClass}>{primary}</div>
      )}
      {thumbs.length > 1 ? (
        <div className="tk-v1-product-gallery-strip">
          {thumbs.map((thumb) => (
            <button
              key={thumb.key}
              type="button"
              className={cx(
                "tk-v1-product-gallery-thumb",
                thumb.selected && "tk-v1-product-gallery-thumb-selected",
              )}
              aria-label={thumb.label}
              aria-pressed={thumb.selected}
              onClick={thumb.onSelect}
            >
              {thumb.image}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export interface TkImagePreviewProps {
  onClose: () => void;
  /** The dialog's accessible name. */
  label: string;
  closeLabel: string;
  /** The picture, an `img`; it is fitted to the window. */
  children: ReactNode;
}

/** One picture shown large over the dialog that opened it (README 6.66). */
export function TkImagePreview({ onClose, label, closeLabel, children }: TkImagePreviewProps) {
  return (
    <TkModal
      isOpen
      onClose={onClose}
      title={label}
      hideHeader
      className="tk-v1-image-preview"
      backdropClassName="tk-v1-image-preview-backdrop"
      ariaLabel={label}
      closeLabel={closeLabel}
    >
      <TkIconButton
        label={closeLabel}
        variant="ghost"
        size="sm"
        className="tk-v1-image-preview-close"
        onClick={onClose}
      >
        <X size={16} aria-hidden="true" />
      </TkIconButton>
      {children}
    </TkModal>
  );
}
