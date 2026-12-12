import { useTranslation } from "react-i18next";
import {
  billingEnumLabel,
  billingPlanDisplayName,
  entitlementStatusLabel,
  findPlanDefinition,
  sortUsageWindows,
  usagePercentLabel,
} from "../../../components/billing/billing-labels.js";
import { CheckIcon, CopyIcon } from "../../../components/icons.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useCopyFeedback } from "../../../hooks/useCopyFeedback.js";
import { InviteLinkCopyButton } from "../../../components/partner/InviteLinkCopyButton.js";
import { getUserAccountLabel } from "../../../lib/user-manager.js";
import { formatLocalizedDate, formatShortDateTime } from "../../../lib/format-datetime.js";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkIconButton,
  TkInfoTip,
  TkKeyValueList,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSegmentedMeter,
  TkText,
  type TkKeyValueItem,
} from "../../../components/design-system/index.js";

interface AccountProfileCardProps {
  onLogout: () => void;
}

export function AccountProfileCard({ onLogout }: AccountProfileCardProps) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const { copied: copiedInvite, copy: copyInvite } = useCopyFeedback<"code">();
  if (!user) return null;
  const billingOverview = entityStore.billingOverview;
  const planDefinitions = entityStore.billingPlanDefinitions;
  const accountLlm = billingOverview?.accountLlm ?? null;
  const llmUsages = sortUsageWindows(accountLlm?.entitlement.usage ?? []);
  const validUntil = accountLlm?.entitlement.validUntil ?? null;
  const accountPlan = findPlanDefinition(
    planDefinitions,
    accountLlm?.planId,
    accountLlm?.entitlement.product,
  );
  const planLabel = accountPlan
    ? billingPlanDisplayName(t, accountPlan)
    : accountLlm?.entitlement.subscription
      ? entitlementStatusLabel(t, accountLlm.entitlement)
      : t("billing.notSubscribed");
  const inviteCode = user.agent?.active ? (user.agent.inviteCode ?? null) : null;

  const accountLabel = getUserAccountLabel(user);
  const facts: TkKeyValueItem[] = [
    {
      id: "plan",
      label: t("account.plan"),
      value: <TkBadge tone="accent">{accountLlm?.entitlement ? planLabel : "\u2014"}</TkBadge>,
    },
    {
      id: "memberSince",
      label: t("account.memberSince"),
      value: formatLocalizedDate(user.createdAt, i18n.language),
    },
    {
      id: "validUntil",
      label: t("account.validUntil"),
      value: formatLocalizedDate(validUntil, i18n.language),
    },
  ];
  if (inviteCode) {
    facts.push({
      id: "inviteCode",
      label: (
        <TkCluster gap="sm" data-tutorial-id="account-invite-code">
          {t("account.inviteCode")}
          <TkInfoTip label={t("account.inviteCodeTooltip")} />
        </TkCluster>
      ),
      value: (
        <TkCluster gap="sm">
          <strong>{inviteCode}</strong>
          <TkIconButton
            size="sm"
            variant="ghost"
            label={copiedInvite === "code" ? t("common.copied") : t("common.copy")}
            onClick={() => void copyInvite("code", inviteCode)}
          >
            {copiedInvite === "code" ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
          </TkIconButton>
          <InviteLinkCopyButton inviteCode={inviteCode} target="website" variant="ghost" size="sm" />
          <InviteLinkCopyButton inviteCode={inviteCode} target="app" variant="ghost" size="sm" />
        </TkCluster>
      ),
    });
  }
  for (const usage of llmUsages) {
    const remaining = usage.remainingPercent;
    const remainingText = t("billing.usageRemainingPercent", {
      percent: usagePercentLabel(remaining),
    });
    const windowLabel = billingEnumLabel(t, "usageWindow", usage.window);
    // One row per metric and window; the window is part of the name so two rows never read alike.
    const metricLabel = t("billing.usageMetricWithWindow", {
      metric: billingEnumLabel(t, "usageMetric", usage.metric),
      window: windowLabel,
    });
    facts.push({
      id: `usage:${usage.metric}:${usage.window}`,
      label: metricLabel,
      span: "full",
      value: (
        <>
          <TkSegmentedMeter
            label={metricLabel}
            total={100}
            valueText={remainingText}
            state={remaining < 20 ? "warning" : "normal"}
            segments={[
              {
                id: "remaining",
                label: windowLabel,
                value: remaining,
                valueLabel: remainingText,
                series: 1,
              },
            ]}
          />
          <TkText tone="muted" size="supporting">
            {t("account.quotaRefreshAt", {
              time: formatShortDateTime(usage.refreshAt, i18n.language),
            })}
          </TkText>
        </>
      ),
    });
  }

  return (
    <TkPanel as="section" padding="none" clip data-tutorial-id="account-profile">
      <TkPanelHeader
        headingLevel={2}
        title={user.name || accountLabel}
        description={user.name ? accountLabel : undefined}
        actions={
          <TkButton variant="danger" onClick={onLogout}>
            {t("auth.logout")}
          </TkButton>
        }
      />
      <TkPanelBody data-tutorial-id={llmUsages.length > 0 ? "account-quota" : undefined}>
        <TkKeyValueList items={facts} />
      </TkPanelBody>
    </TkPanel>
  );
}
