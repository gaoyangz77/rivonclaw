import { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkCluster,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkProgress,
  TkText,
} from "../../../components/design-system/index.js";
import {
  describeQuotaGroup,
  describeQuotaNextTier,
  formatQuotaMoment,
} from "../affiliate-campaign-quota.js";
import "./AffiliateCampaignOutreachQuotaCard.css";

const QUOTA_KEY = "ecommerce.affiliateCampaign.quota";

/**
 * The shop's TikTok creator outreach quota on a running Campaign (ADR-162 §2). Only a shop with a
 * real weekly period (US) or a one-off allowance has a quota to show; every other shop, and a
 * shop whose quota could not be read, shows nothing here and the diagnosis lists the rest.
 */
export function AffiliateCampaignOutreachQuotaCard({
  quota,
  timeZone,
}: {
  quota: GQL.AffiliateOutreachQuota;
  /** The Campaign's IANA time zone: the reset moment is shown in it, never in the browser's. */
  timeZone: string;
}) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const number = (value: number) => new Intl.NumberFormat(locale).format(value);

  if (quota.kind === GQL.AffiliateOutreachQuotaKind.OneOffAllowance) {
    const limit = quota.totalLimit ?? null;
    const used = quota.totalUsed ?? null;
    return (
      <TkPanel as="section" padding="none" data-testid="campaign-outreach-quota-card">
        <TkPanelHeader
          headingLevel={3}
          title={t(`${QUOTA_KEY}.oneOff.title`)}
          description={t(`${QUOTA_KEY}.oneOff.subtitle`)}
        />
        {used !== null && (
          <TkPanelBody>
            <TkProgress
              label={t(`${QUOTA_KEY}.oneOff.title`)}
              hideLabel
              value={limit !== null && limit > 0 ? used : 0}
              max={limit !== null && limit > 0 ? limit : 1}
              tone={limit === null ? "neutral" : used >= limit ? "warning" : "accent"}
              valueText={
                limit === null
                  ? t(`${QUOTA_KEY}.card.usedUnlimited`, { used: number(used) })
                  : t(`${QUOTA_KEY}.card.used`, { used: number(used), limit: number(limit) })
              }
            />
          </TkPanelBody>
        )}
      </TkPanel>
    );
  }

  if (quota.kind !== GQL.AffiliateOutreachQuotaKind.Weekly) return null;

  const reset = quota.periodEnd ? formatQuotaMoment(quota.periodEnd, timeZone, locale, t) : null;
  const nextTier = describeQuotaNextTier(quota.nextTier, { t, locale });
  return (
    <TkPanel as="section" padding="none" data-testid="campaign-outreach-quota-card">
      <TkPanelHeader
        headingLevel={3}
        title={t(`${QUOTA_KEY}.card.title`)}
        description={
          reset
            ? t(`${QUOTA_KEY}.card.subtitle`, { time: reset.text })
            : t(`${QUOTA_KEY}.card.subtitleNoReset`)
        }
        actions={
          quota.gmvTier != null ? (
            <TkBadge tone="info">{t(`${QUOTA_KEY}.card.tier`, { tier: quota.gmvTier })}</TkBadge>
          ) : undefined
        }
      />
      <TkPanelBody>
        <div className="affiliate-campaign-quota-groups">
          {quota.groups.map((group) => {
            const view = describeQuotaGroup(group, {
              t,
              locale,
              resetWeekday: reset?.weekday ?? null,
            });
            return (
              <TkPanel
                key={view.key}
                variant="subtle"
                padding="md"
                data-testid="campaign-quota-group"
              >
                <div className="affiliate-campaign-quota-group">
                  <TkProgress
                    label={view.label}
                    value={view.value}
                    max={view.max}
                    valueText={view.valueText}
                    tone={view.tone}
                  />
                  <TkCluster>
                    {view.exhausted ? (
                      <TkBadge tone="warning">{view.note}</TkBadge>
                    ) : (
                      <TkText tone="muted" size="supporting">
                        {view.note}
                      </TkText>
                    )}
                    {view.targeted && (
                      <TkBadge tone="info">{t(`${QUOTA_KEY}.card.targeted`)}</TkBadge>
                    )}
                  </TkCluster>
                </div>
              </TkPanel>
            );
          })}
        </div>
        {nextTier && (
          <TkText as="p" tone="secondary" size="supporting">
            {nextTier}
          </TkText>
        )}
      </TkPanelBody>
    </TkPanel>
  );
}
