import { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkItemList,
  TkItemListRow,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
  type TkBadgeTone,
} from "../../../components/design-system/index.js";
import {
  describeStallChecks,
  isStallProblem,
  stallDiagnosisSubtitle,
  type StallRow,
} from "../affiliate-campaign-quota.js";
import "./AffiliateCampaignStallDiagnosis.css";

const QUOTA_KEY = "ecommerce.affiliateCampaign.quota";

const STATUS_TONE: Record<GQL.AffiliateCampaignStallCheckStatus, TkBadgeTone> = {
  [GQL.AffiliateCampaignStallCheckStatus.Ok]: "success",
  [GQL.AffiliateCampaignStallCheckStatus.Info]: "neutral",
  [GQL.AffiliateCampaignStallCheckStatus.Problem]: "danger",
  [GQL.AffiliateCampaignStallCheckStatus.Likely]: "warning",
};

/** What the diagnosis needs from the quota query, as plain values. */
export type StallDiagnosisData = Pick<GQL.AffiliateCampaignQuotaStatus, "timeZone" | "checks"> & {
  quota: Pick<GQL.AffiliateOutreachQuota, "kind" | "groups" | "fetchedAt">;
};

/**
 * "Why it didn't send enough today" on a running Campaign (ADR-162 §2): one ranked list that holds
 * every reason the Backend found. The first problem leads with its explanation and the way out;
 * the rest are one line each. A failed or pending read never takes the page down.
 */
export function AffiliateCampaignStallDiagnosis({
  data,
  loading,
  failed,
  nowMs,
  canEdit,
  lowYieldNoticeShown,
  onEdit,
}: {
  data: StallDiagnosisData | null;
  loading: boolean;
  failed: boolean;
  nowMs: number;
  /** Whether this person may edit the Campaign; without it a fix is told but not offered. */
  canEdit: boolean;
  /** The low-yield notice above already carries its own edit and keep buttons. */
  lowYieldNoticeShown: boolean;
  /** Opens the Campaign's edit dialog on the creator requirements. */
  onEdit: () => void;
}) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;

  if (!data) {
    if (!failed && !loading) return null;
    return (
      <TkPanel as="section" padding="none" data-testid="campaign-stall-diagnosis">
        <TkPanelHeader headingLevel={3} title={t(`${QUOTA_KEY}.diagnosis.title`)} />
        <TkPanelBody>
          <TkText as="p" tone="muted" size="supporting">
            {failed ? t(`${QUOTA_KEY}.diagnosis.unavailable`) : t(`${QUOTA_KEY}.diagnosis.loading`)}
          </TkText>
        </TkPanelBody>
      </TkPanel>
    );
  }

  const rows = describeStallChecks(data.checks, {
    t,
    locale,
    timeZone: data.timeZone,
    quota: data.quota,
  });
  const lead = rows.find((row) => isStallProblem(row.status)) ?? null;
  const rest = rows.filter((row) => row !== lead);
  const offerFix = (row: StallRow) =>
    canEdit &&
    !(row.code === GQL.AffiliateCampaignStallCheckCode.SearchLowYield && lowYieldNoticeShown);

  return (
    <TkPanel as="section" padding="none" data-testid="campaign-stall-diagnosis">
      <TkPanelHeader
        headingLevel={3}
        title={t(`${QUOTA_KEY}.diagnosis.${lead ? "title" : "titleClear"}`)}
        description={stallDiagnosisSubtitle(data.quota.fetchedAt, nowMs, locale, t)}
      />
      <TkPanelBody>
        <div className="affiliate-campaign-stall-body">
          {lead && (
            <TkAlert
              tone="warning"
              title={lead.title}
              data-testid="campaign-stall-lead"
              actions={
                lead.fix && offerFix(lead) ? (
                  <TkButton variant="primary" size="sm" onClick={onEdit}>
                    {t(
                      `${QUOTA_KEY}.diagnosis.${
                        lead.fix.action === "editRequirements" ? "editRequirements" : "editCampaign"
                      }`,
                    )}
                  </TkButton>
                ) : undefined
              }
            >
              <StallRowText row={lead} />
            </TkAlert>
          )}
          <TkItemList>
            {rest.map((row) => (
              <TkItemListRow
                key={row.code}
                data-testid="campaign-stall-row"
                title={row.title}
                badges={
                  <TkBadge tone={STATUS_TONE[row.status]}>
                    {t(`${QUOTA_KEY}.diagnosis.status.${row.status}`)}
                  </TkBadge>
                }
                description={
                  row.details.length > 0 || row.reasons.length > 0 || row.fix ? (
                    <StallRowText row={row} />
                  ) : undefined
                }
                action={
                  row.fix && offerFix(row) ? (
                    <TkButton variant="secondary" size="sm" onClick={onEdit}>
                      {t(
                        `${QUOTA_KEY}.diagnosis.${
                          row.fix.action === "editRequirements"
                            ? "editRequirements"
                            : "editCampaign"
                        }`,
                      )}
                    </TkButton>
                  ) : undefined
                }
              />
            ))}
          </TkItemList>
        </div>
      </TkPanelBody>
    </TkPanel>
  );
}

/** The sentences under a row's title: what is going on, the Provider's reasons, the way out. */
function StallRowText({ row }: { row: StallRow }) {
  const { t } = useTranslation();
  return (
    <div className="affiliate-campaign-stall-text">
      {row.details.length > 0 && (
        <TkText as="p" size="supporting" tone="secondary">
          {row.details.join(" ")}
        </TkText>
      )}
      {row.reasons.length > 0 && (
        <div className="affiliate-campaign-stall-reasons">
          <TkText as="p" size="supporting" tone="muted">
            {t("ecommerce.affiliateCampaign.deliveryRetryReason")}
          </TkText>
          <ul>
            {row.reasons.map((reason) => (
              <li key={reason}>
                <TkText size="supporting" tone="secondary">
                  {reason}
                </TkText>
              </li>
            ))}
          </ul>
        </div>
      )}
      {row.fix && (
        <TkText as="p" size="supporting" tone="secondary">
          {row.fix.text}
        </TkText>
      )}
    </div>
  );
}
