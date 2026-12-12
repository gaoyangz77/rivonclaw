import type { MouseEvent } from "react";
import { TkSegmentedMeter, type TkMeterState } from "./Meter.js";
import "./tk-v1.css";
import { mergeTooltipAnchor, useTkTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkUsageCardProps {
  /** Where the card leads; it is a real link, so a modified click opens it the browser's way. */
  href: string;
  /** A plain click: the product handles it (client-side navigation) and the link is not followed. */
  onSelect?: () => void;
  /** What is measured ("Credits this month"). */
  title: string;
  /** Beside the title, a short fact about the allowance (the plan's name). */
  value: string;
  /** The measure in words under the bar ("Used 2,640 / 4,000"). */
  detail: string;
  /** The bar's name, for assistive technology. */
  meterLabel: string;
  /** The allowance the bar stands for. */
  total: number;
  used: number;
  /** The bar's meaning in words (`aria-valuetext`). */
  meterValueText: string;
  state?: TkMeterState;
  /**
   * The meter alone, for a rail with no room for words. The link is then named and titled by
   * `compactLabel`, which must carry the same numbers the full card prints.
   */
  compact?: boolean;
  compactLabel: string;
  className?: string;
}

function isPlainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * A small link card that sums up one allowance: what it is, a fact about it, a thin meter and the
 * measure in words. `state` tints the card's edge and the fact (never the only signal: the numbers
 * are printed too). For a shell that keeps the allowance in view and leads to the page that
 * explains it; the sidebar's "credits this month" is the first use.
 */
export function TkUsageCard({
  href,
  onSelect,
  title,
  value,
  detail,
  meterLabel,
  total,
  used,
  meterValueText,
  state = "normal",
  compact = false,
  compactLabel,
  className,
}: TkUsageCardProps) {
  // The collapsed sidebar shows only the meter; its summary shows in the shared tooltip.
  const { anchorProps, tooltip } = useTkTooltip({
    label: compact ? compactLabel : undefined,
    placement: "right",
  });
  return (
    <>
    <a
      href={href}
      className={cx(
        "tk-v1-usage-card",
        state !== "normal" && `tk-v1-usage-card-${state}`,
        compact && "tk-v1-usage-card-compact",
        className,
      )}
      aria-label={compact ? compactLabel : undefined}
      {...mergeTooltipAnchor(anchorProps, {})}
      onClick={(event) => {
        if (!onSelect || !isPlainClick(event)) return;
        event.preventDefault();
        onSelect();
      }}
    >
      {!compact && (
        <span className="tk-v1-usage-card-head">
          <span className="tk-v1-usage-card-title">{title}</span>
          <strong className="tk-v1-usage-card-value">{value}</strong>
        </span>
      )}
      <TkSegmentedMeter
        className="tk-v1-usage-card-meter"
        label={meterLabel}
        total={total}
        valueText={meterValueText}
        state={state}
        segments={[{ id: "used", label: title, value: used, valueLabel: String(used), series: 1 }]}
      />
      {!compact && <span className="tk-v1-usage-card-detail">{detail}</span>}
    </a>
    {tooltip}
    </>
  );
}
