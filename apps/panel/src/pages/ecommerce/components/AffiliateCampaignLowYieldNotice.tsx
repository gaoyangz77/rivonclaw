import { useTranslation } from "react-i18next";
import { TkAlert, TkButton } from "../../../components/design-system/index.js";
import "./AffiliateCampaignLowYieldNotice.css";

/** The Backend's low-yield facts as plain values (never a store node). */
export interface CampaignLowYieldFacts {
  zeroYieldRounds: number;
  scanned: number;
  /** Set while the Backend is pacing the Campaign down to save quota. */
  slowedUntil?: string | null;
}

/**
 * Shown on a search Campaign whose last 10 search rounds qualified nobody. The seller decides:
 * loosen the conditions or keep them. Nothing here changes a condition by itself.
 */
export function AffiliateCampaignLowYieldNotice({
  facts,
  keeping,
  onEdit,
  onKeep,
}: {
  facts: CampaignLowYieldFacts;
  keeping: boolean;
  onEdit: () => void;
  onKeep: () => void;
}) {
  const { t } = useTranslation();
  return (
    <TkAlert
      tone="warning"
      data-testid="campaign-low-yield-notice"
      title={t("ecommerce.affiliateCampaign.lowYield.title")}
      actions={
        <div className="affiliate-campaign-low-yield-actions">
          <TkButton
            variant="primary"
            size="sm"
            onClick={onEdit}
            data-testid="campaign-low-yield-edit"
          >
            {t("ecommerce.affiliateCampaign.lowYield.edit")}
          </TkButton>
          <TkButton
            variant="ghost"
            size="sm"
            disabled={keeping}
            onClick={onKeep}
            data-testid="campaign-low-yield-keep"
          >
            {t("ecommerce.affiliateCampaign.lowYield.keep")}
          </TkButton>
        </div>
      }
    >
      <div className="affiliate-campaign-low-yield-facts">
        <p>
          {t("ecommerce.affiliateCampaign.lowYield.summary", {
            count: facts.zeroYieldRounds,
            scanned: facts.scanned.toLocaleString(),
          })}
        </p>
        {facts.slowedUntil ? <p>{t("ecommerce.affiliateCampaign.lowYield.slowed")}</p> : null}
        <p>{t("ecommerce.affiliateCampaign.lowYield.suggestion")}</p>
      </div>
    </TkAlert>
  );
}
