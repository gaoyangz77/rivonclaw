import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkFormStack,
  TkKeyValueList,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
} from "../../../components/design-system/index.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import {
  COPILOT_ENTERPRISE_PLAN_ID,
  COPILOT_ENTERPRISE_TRIAL_PLAN_ID,
  COPILOT_FREE_PLAN_ID,
  defaultCopilotCurrency,
  formatCredits,
  formatMoneyMinor,
  trialDaysLeft,
} from "../../../lib/copilot-plan.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";

interface CurrentPlanPanelProps {
  /** The signed-in user may buy or change the plan (the account owner). */
  canManage: boolean;
  /** Some level can be bought now, so an upgrade action makes sense. */
  canUpgrade: boolean;
  onUpgrade: () => void;
  onRenew: () => void;
}

/** The account's plan: what it includes, what it costs, how far it is paid, and the actions the rules allow. */
export const CurrentPlanPanel = observer(function CurrentPlanPanel({
  canManage,
  canUpgrade,
  onUpgrade,
  onRenew,
}: CurrentPlanPanelProps) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const status = entityStore.copilotPlan.accountStatus;
  if (!status) return null;

  const locale = i18n.language;
  const plan = status.plan;
  const interval = plan.billingInterval === "YEAR" ? "YEAR" : "MONTH";
  const onFree = plan.planId === COPILOT_FREE_PLAN_ID;
  const onContract = plan.planId === COPILOT_ENTERPRISE_PLAN_ID;
  const onTrial = plan.planId === COPILOT_ENTERPRISE_TRIAL_PLAN_ID;
  // The price in the currency the subscription was paid in; an assigned plan has none, so it is
  // shown in the language's currency.
  const currency = defaultCopilotCurrency(plan.provider, locale);
  const listPrice = entityStore.copilotPlan.priceFor(plan.planId, currency);

  let price: string;
  if (onFree) price = t("copilotPlan.free");
  else if (onTrial) price = t("copilotPlan.current.priceTrial");
  else if (!listPrice) price = t("copilotPlan.catalog.contract");
  else {
    price = t(`copilotPlan.perInterval.${interval}`, {
      price: formatMoneyMinor(
        interval === "YEAR" ? listPrice.annualPriceMinor : listPrice.monthlyPriceMinor,
        currency,
        locale,
      ),
    });
  }

  const coupon = status.coupon;
  const couponText = coupon
    ? coupon.validUntil
      ? t("copilotPlan.current.couponUntil", {
          percent: coupon.percentOfList,
          date: formatLocalizedDate(coupon.validUntil, locale),
        })
      : t("copilotPlan.current.couponValue", { percent: coupon.percentOfList })
    : null;

  const manageActions =
    canManage && !onContract ? (
      <>
        {!onFree && !onTrial && (
          <TkButton variant="secondary" onClick={onRenew}>
            {t("copilotPlan.current.renew")}
          </TkButton>
        )}
        {canUpgrade && (
          <TkButton variant="primary" onClick={onUpgrade}>
            {t("copilotPlan.current.upgrade")}
          </TkButton>
        )}
      </>
    ) : null;

  return (
    <TkPanel
      as="section"
      padding="none"
      clip
      data-tutorial-id="billing-account-plan"
      aria-label={t("copilotPlan.current.title")}
    >
      <TkPanelHeader title={t("copilotPlan.current.title")} actions={manageActions} />
      <TkPanelBody>
        <TkFormStack>
          <TkKeyValueList
            items={[
              {
                id: "plan",
                label: t("copilotPlan.current.plan"),
                value: t(`copilotPlan.plans.${plan.planId}`),
              },
              {
                id: "featureGroup",
                label: t("copilotPlan.current.featureGroup"),
                value: t(`copilotPlan.featureGroups.${plan.featureGroup}`),
              },
              {
                id: "credits",
                label: t("copilotPlan.current.creditsPerMonth"),
                value: formatCredits(plan.monthlyCredits, locale),
              },
              { id: "price", label: t("copilotPlan.current.price"), value: price },
              {
                id: "interval",
                label: t("copilotPlan.current.interval"),
                value: onFree || onContract || onTrial ? "—" : t(`copilotPlan.intervals.${interval}`),
              },
              {
                id: "periodEnd",
                label: t("copilotPlan.current.periodEnd"),
                value: plan.validUntil ? (
                  onTrial ? (
                    <>
                      {formatLocalizedDate(plan.validUntil, locale)}{" "}
                      <TkBadge tone="info">
                        {t("copilotPlan.current.trialDaysLeft", {
                          days: trialDaysLeft(plan.validUntil, Date.now()),
                        })}
                      </TkBadge>
                    </>
                  ) : (
                    formatLocalizedDate(plan.validUntil, locale)
                  )
                ) : (
                  t("copilotPlan.current.noPeriodEnd")
                ),
              },
              {
                id: "subAccounts",
                label: t("copilotPlan.current.subAccounts"),
                value: t("copilotPlan.current.subAccountsValue", {
                  active: status.subAccounts.active,
                  limit: status.subAccounts.limit,
                }),
              },
            ]}
          />
          {couponText && (
            <TkAlert tone="info" title={t("copilotPlan.current.coupon")}>
              {couponText}
            </TkAlert>
          )}
          {onTrial && (
            <TkAlert tone="info" title={t("copilotPlan.current.trialNoticeTitle")}>
              {t("copilotPlan.current.trialNoticeBody")}
            </TkAlert>
          )}
          {onContract && <TkAlert tone="info">{t("copilotPlan.current.contract")}</TkAlert>}
          {!canManage && <TkAlert tone="info">{t("copilotPlan.current.ownerOnly")}</TkAlert>}
        </TkFormStack>
      </TkPanelBody>
    </TkPanel>
  );
});
