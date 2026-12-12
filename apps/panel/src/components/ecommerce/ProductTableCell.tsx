import type { ReactNode } from "react";
import { TkPrivate, TkProductLine, tkProductLineText, TkHoverTip } from "../design-system/index.js";
import { ShopIcon } from "../icons.js";
import { RemoteMediaImage } from "../images/RemoteMediaImage.js";

export interface ProductTableCellProps {
  title?: string | null;
  imageUrl?: string | null;
  image?: ReactNode;
  skus?: readonly (string | null | undefined)[];
  extraSkuCount?: number;
  skuLabel: string;
  productId?: string | null;
  productIdLabel?: string;
  emptyTitle?: string;
  className?: string;
}

/** A compact product identity for tables; missing catalog facts stay visibly missing. */
export function ProductTableCell({
  title,
  imageUrl,
  image,
  skus = [],
  extraSkuCount,
  skuLabel,
  productId,
  productIdLabel,
  emptyTitle = "—",
  className,
}: ProductTableCellProps) {
  const productTitle = title?.trim();
  const distinctSkus = [...new Set(skus.map((sku) => sku?.trim()).filter((sku): sku is string => Boolean(sku)))];
  const firstSku = distinctSkus[0];
  const remainingSkuCount = extraSkuCount ?? distinctSkus.length - 1;

  return (
    <TkProductLine
      className={`commerce-product-table-cell${className ? ` ${className}` : ""}`}
      media={
        image ??
        (imageUrl ? (
          <RemoteMediaImage sourceUrl={imageUrl} alt="" loading="lazy" sensitive />
        ) : (
          <ShopIcon />
        ))
      }
    >
      <TkPrivate
        as="strong"
        className={tkProductLineText.title}
        sensitive={Boolean(productTitle)}
        title={productTitle || undefined}
      >
        {productTitle || productId || emptyTitle}
      </TkPrivate>
      {firstSku ? (
        <small className={tkProductLineText.meta}>
          <span>{skuLabel} · </span>
          <TkPrivate as="span" className={tkProductLineText.metaValue} title={distinctSkus.join(" · ")}>
            {firstSku}
          </TkPrivate>
          {remainingSkuCount > 0 ? <span>+{remainingSkuCount}</span> : null}
        </small>
      ) : productId && productTitle ? (
        <TkHoverTip as="small" onlyWhenClipped className={tkProductLineText.meta} label={productId}>
          {productIdLabel ? `${productIdLabel} · ` : null}
          {productId}
        </TkHoverTip>
      ) : null}
    </TkProductLine>
  );
}
