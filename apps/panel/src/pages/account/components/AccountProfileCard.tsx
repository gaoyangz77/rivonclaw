import { useState } from "react";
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
  const [inviteCopied, setInviteCopied] = useState(false);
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

  async function copyInviteCode() {
    if (!inviteCode) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteCode);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = inviteCode;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setInviteCopied(true);
      window.setTimeout(() => setInviteCopied(false), 1400);
    } catch {
      setInviteCopied(false);
    }
  }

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
            label={inviteCopied ? t("common.copied") : t("common.copy")}
            onClick={() => void copyInviteCode()}
          >
            {inviteCopied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
          </TkIconButton>
        </TkCluster>
      ),
    });
  }
  for (const usage of llmUsages) {
    const remaining = usage.remainingPercent;
    const remainingText = t("billing.usageRemainingPercent", {
      percent: usagePercentLabel(remaining),
    });
    const metricLabel = billingEnumLabel(t, "usageMetric", usage.metric);
    const windowLabel = billingEnumLabel(t, "usageWindow", usage.window);
    facts.push({
      id: `usage:${usage.metric}:${usage.window}`,
      label: metricLabel,
      span: "full",
      value: (
        <>
          <TkSegmentedMeter
            label={`${metricLabel} ${windowLabel}`}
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
