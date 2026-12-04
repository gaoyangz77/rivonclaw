import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TkAlert, TkBadge, TkPrivate } from "../../../components/design-system/index.js";
import type { ShopSettingRow } from "../rules-types.js";
import type { SourceTally } from "../rules-utils.js";

/** How many failed shops are named; the rest are counted. */
const NAMED_FAILED_SHOPS = 5;

interface ShopSettingStatusProps {
  tally: SourceTally;
  failedRows: readonly ShopSettingRow<unknown>[];
}

/**
 * Where the account's shops stand, as chips: how many follow the account setting, how many are
 * still being updated, how many failed. The failed chip opens the reasons and the shops.
 */
export function ShopSettingStatus({ tally, failedRows }: ShopSettingStatusProps) {
  const { t } = useTranslation();
  const [showFailures, setShowFailures] = useState(false);
  const named = failedRows.slice(0, NAMED_FAILED_SHOPS);

  return (
    <div className="rules-status">
      <div className="rules-status-line">
        <TkBadge tone="success">{t("shopSettings.status.following", { count: tally.following })}</TkBadge>
        {tally.pending > 0 && (
          <TkBadge tone="info" dot>
            {t("shopSettings.status.pending", { count: tally.pending })}
          </TkBadge>
        )}
        {tally.failed > 0 && (
          <button
            type="button"
            className="rules-chip-button"
            aria-expanded={showFailures}
            onClick={() => setShowFailures((open) => !open)}
          >
            <TkBadge tone="warning">{t("shopSettings.status.failed", { count: tally.failed })}</TkBadge>
          </button>
        )}
        <span className="rules-muted">{t("shopSettings.status.hint")}</span>
      </div>
      {tally.failed > 0 && showFailures && (
        <TkAlert tone="warning" title={t("shopSettings.status.failedTitle")}>
          <ul className="rules-failure-list">
            {tally.failedByCode.map(({ code, count }) => (
              <li key={code}>{t(`shopSettings.failure.${code}`, { count })}</li>
            ))}
          </ul>
          <p className="rules-failure-shops">
            {named.map((row, index) => (
              <span key={row.id}>
                {index > 0 && ", "}
                <TkPrivate sensitive={row.labelSensitive}>{row.label}</TkPrivate>
              </span>
            ))}
            {failedRows.length > named.length &&
              t("shopSettings.status.failedMore", { count: failedRows.length - named.length })}
          </p>
        </TkAlert>
      )}
    </div>
  );
}
