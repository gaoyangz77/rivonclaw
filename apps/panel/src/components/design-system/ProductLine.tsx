import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkProductLineSize = "sm" | "md";

export interface TkProductLineProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** `md` (default) is a 48px tile with a two-line title; `sm` is a 32px tile for a dense queue. */
  size?: TkProductLineSize;
  /**
   * What fills the tile: the product picture (`img`, a `TkImageSlot`) or an icon. A picture covers
   * the tile; an icon is centred and muted. The tile is decorative: the lines beside it name the
   * product.
   */
  media: ReactNode;
  /** The lines beside the tile, each with one of the `tkProductLineText` classes. */
  children: ReactNode;
}

/**
 * A product's identity on one line of a table or a work queue (README 6.73): a bordered tile and
 * the lines that name it. The product code owns what the lines say (title, SKU, id) and wraps a
 * seller's text in `TkPrivate`; this part owns the tile, the gaps and the text sizes. For a
 * product shown on its own use `TkProductCard`; inside another record, `TkProductSummary`.
 */
export function TkProductLine({
  size = "md",
  media,
  className,
  children,
  ...props
}: TkProductLineProps) {
  return (
    <div {...props} className={cx("tk-v1-product-line", `tk-v1-product-line-${size}`, className)}>
      <span className="tk-v1-product-line-media" aria-hidden="true">
        {media}
      </span>
      <span className="tk-v1-product-line-copy">{children}</span>
    </div>
  );
}

/**
 * The text lines of a `TkProductLine`, as class lists for an element the product code renders
 * itself (a `TkPrivate`, a `strong`): `<TkPrivate as="strong" className={tkProductLineText.title}>`.
 */
export const tkProductLineText = {
  /** `md`: the product's title, bold, cut after two lines. */
  title: "tk-v1-product-line-title",
  /** `md`: the quiet line under the title (the SKU, the id), one line. */
  meta: "tk-v1-product-line-meta",
  /** The part of the meta line that is cut with an ellipsis when it is long (the SKU itself). */
  metaValue: "tk-v1-product-line-meta-value",
  /** `sm`: the first line, the seller's SKU, bold, one line. */
  sku: "tk-v1-product-line-sku",
  /** `sm`: the first line's quiet count ("+2"). */
  count: "tk-v1-product-line-count",
  /** `sm`: a quiet line (the name, the id), one line. */
  name: "tk-v1-product-line-name",
  /** `sm`: the SKU line, with the count beside it. */
  primary: "tk-v1-product-line-primary",
} as const;
