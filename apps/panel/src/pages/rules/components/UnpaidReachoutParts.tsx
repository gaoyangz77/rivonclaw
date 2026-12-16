import { TkButton, TkCluster } from "../../../components/design-system/index.js";

/** The placeholders a reminder's wording may contain; the backend fills them in for each order. */
export const UNPAID_REACHOUT_TOKENS = ["{{order_id}}", "{{product_count}}", "{{shop_name}}"] as const;

/** A wait in minutes as a seller reads it: minutes, hours or whole days. Empty for a value that is not a number. */
export function humanDelay(minutes: number, language: string): string {
  if (!Number.isFinite(minutes)) return "";
  if (minutes < 60) return language.startsWith("zh") ? `${minutes} 分钟` : `${minutes} min`;
  if (minutes % 1440 === 0)
    return language.startsWith("zh") ? `${minutes / 1440} 天` : `${minutes / 1440}d`;
  const hours = Math.round((minutes / 60) * 10) / 10;
  return language.startsWith("zh") ? `${hours} 小时` : `${hours}h`;
}

/** One button per placeholder; each hands its token to `onInsert`, which appends it to the wording. */
export function UnpaidTokenButtons({
  onInsert,
  disabled = false,
}: {
  onInsert: (token: string) => void;
  disabled?: boolean;
}) {
  return (
    <TkCluster>
      {UNPAID_REACHOUT_TOKENS.map((token) => (
        <TkButton
          type="button"
          key={token}
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={() => onInsert(token)}
        >
          {token}
        </TkButton>
      ))}
    </TkCluster>
  );
}
