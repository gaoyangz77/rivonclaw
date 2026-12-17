import { useTranslation } from "react-i18next";
import { TkUsageCard } from "../components/design-system/index.js";
import {
  COPILOT_ENTERPRISE_TRIAL_PLAN_ID,
  COPILOT_FREE_PLAN_ID,
  creditLevel,
  formatCredits,
  trialDaysLeft,
} from "../lib/copilot-plan.js";
import "./SidebarCredits.css";

export const SIDEBAR_CREDITS_TARGET_PATH = "/account/billing";

export interface SidebarCreditsProps {
  /** The account's plan id (`COPILOT_L3`); its name is `copilotPlan.plans.<planId>`. */
  planId: string;
  /** The end of the period (ISO time); the sidebar shows the days left for a trial. */
  validUntil?: string | null;
  allowanceCredits: number;
  usedCredits: number;
  remainingCredits: number;
  collapsed: boolean;
  onOpen: (path: string) => void;
}

/**
 * This month's credits above the pinned sidebar entries (ADR-136): the plan, a meter and the used
 * share. The whole card leads to the plan page; its tone follows the same low/exhausted levels as
 * the quota banner (`creditLevel`). Collapsed, it is the meter alone, named by the same numbers.
 * Presentational: it takes primitives only, the layout reads them from the store.
 */
export function SidebarCredits({
  planId,
  validUntil,
  allowanceCredits,
  usedCredits,
  remainingCredits,
  collapsed,
  onOpen,
}: SidebarCreditsProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const level = creditLevel({ allowanceCredits, remainingCredits });
  const used = formatCredits(Math.max(0, usedCredits), locale);
  const allowance = formatCredits(allowanceCredits, locale);
  const title = t("copilotPlan.credits.title");
  const normalizedPlanId = planId === "FREE" ? COPILOT_FREE_PLAN_ID : planId;
  const baseName = t(`copilotPlan.plans.${normalizedPlanId}`);
  const planName =
    normalizedPlanId === COPILOT_ENTERPRISE_TRIAL_PLAN_ID && validUntil
      ? t("copilotPlan.sidebar.trialValue", {
          plan: baseName,
          days: trialDaysLeft(validUntil, Date.now()),
        })
      : baseName;
  const detail = t("copilotPlan.sidebar.usedOfAllowance", { used, allowance });

  return (
    <TkUsageCard
      className="sidebar-credits"
      href={SIDEBAR_CREDITS_TARGET_PATH}
      onSelect={() => onOpen(SIDEBAR_CREDITS_TARGET_PATH)}
      title={title}
      value={planName}
      detail={detail}
      meterLabel={t("copilotPlan.credits.meterLabel")}
      total={allowanceCredits}
      used={Math.max(0, usedCredits)}
      meterValueText={t("copilotPlan.credits.meterText", { used, allowance })}
      state={level === "exhausted" ? "danger" : level === "low" ? "warning" : "normal"}
      compact={collapsed}
      compactLabel={`${title}, ${planName}, ${detail}`}
    />
  );
}
