import { TkInfoTip } from "../../../components/design-system/index.js";

export function AffiliateMetricLabel({ label, tooltip }: { label: string; tooltip: string }) {
  return (
    <span className="affiliate-metric-label">
      <span>{label}</span>
      <TkInfoTip label={tooltip} ariaLabel={`${label}: ${tooltip}`} />
    </span>
  );
}
