import { TkPrivate, TkProductLine, tkProductLineText, TkVisuallyHidden, TkHoverTip } from "../design-system/index.js";
import { ShopIcon } from "../icons.js";
import { RemoteMediaImage } from "../images/RemoteMediaImage.js";

export interface CompactProductFieldProps {
  title?: string | null;
  imageUrl?: string | null;
  skus?: readonly (string | null | undefined)[];
  extraSkuCount?: number;
  skuLabel: string;
  productId?: string | null;
  productIdLabel?: string;
  emptyTitle?: string;
}

/** SKU-first product identity for dense work queues. Parent cells own width. */
export function CompactProductField({
  title,
  imageUrl,
  skus = [],
  extraSkuCount,
  skuLabel,
  productId,
  productIdLabel,
  emptyTitle = "—",
}: CompactProductFieldProps) {
  const name = title?.trim();
  const sellerSkus = [
    ...new Set(skus.map((sku) => sku?.trim()).filter((sku): sku is string => Boolean(sku))),
  ];
  const sku = sellerSkus[0];
  const more = Math.max(0, extraSkuCount ?? sellerSkus.length - 1);

  return (
    <TkProductLine
      size="sm"
      className="commerce-compact-product-field"
      media={
        imageUrl ? (
          <RemoteMediaImage sourceUrl={imageUrl} alt="" loading="lazy" sensitive />
        ) : (
          <ShopIcon />
        )
      }
    >
      {sku ? (
        <span className={tkProductLineText.primary}>
          <TkVisuallyHidden as="small">{skuLabel}</TkVisuallyHidden>
          <TkPrivate as="span" className={tkProductLineText.sku} title={sellerSkus.join(" · ")}>
            {sku}
          </TkPrivate>
          {more > 0 ? <small className={tkProductLineText.count}>+{more}</small> : null}
        </span>
      ) : null}
      {name ? (
        <TkPrivate as="span" className={tkProductLineText.name} title={name}>
          {name}
        </TkPrivate>
      ) : null}
      {!sku && productId ? (
        <TkHoverTip onlyWhenClipped className={tkProductLineText.name} label={productId}>
          {productIdLabel ? `${productIdLabel} · ` : ""}
          {productId}
        </TkHoverTip>
      ) : null}
      {!sku && !name && !productId ? (
        <span className={tkProductLineText.name}>{emptyTitle}</span>
      ) : null}
    </TkProductLine>
  );
}
