import {
  campaignCreatorResponseSummary,
  campaignOutreachDisposition,
  campaignOutreachReasonLabel,
  campaignPreApprovalOutcomeLabel,
  campaignRuleMatchLabel,
  formatDateTime,
  formatNumber,
  formatProbability,
  shortId,
  type CampaignCreatorState,
} from "../affiliate-campaign-view.js";
import { resolveWebMediaSrc } from "../../../lib/tk-media-url.js";

import { useEffect, useState } from "react";

import { GQL } from "@rivonclaw/core";

import { useWorkspaceTab } from "../../../lib/workspace-tab-context.js";

import {
  TkBadge,
  TkButton,
  TkCellStack,
  TkCheckbox,
  TkFormStack,
  TkPersonCell,
  TkPopover,
  type TkBadgeProps,
  TkHoverTip,
} from "../../../components/design-system/index.js";

const DISPOSITION_TONE: Record<string, NonNullable<TkBadgeProps["tone"]>> = {
  reached: "success",
  hold: "warning",
  not_reached: "neutral",
};

export function CampaignCreatorStateRow({
  state,
  t,
  onOpen,
  waitingForTargetCollaborationQuota,
}: {
  state: CampaignCreatorState;
  t: (key: string, options?: Record<string, unknown>) => string;
  onOpen: () => void;
  waitingForTargetCollaborationQuota: boolean;
}) {
  const profile = state.creatorProfile;
  const displayName =
    profile?.nickname?.trim() ||
    profile?.username?.trim() ||
    t("ecommerce.affiliateCampaign.profilePending");
  const handle = profile?.username
    ? `@${profile.username.replace(/^@/, "")}`
    : shortId(profile?.creatorOpenId || state.creatorId);
  const followerCount = state.followerCount ?? state.creatorPerformance?.followerCount ?? null;
  const disposition = campaignOutreachDisposition(state.status);
  const outreachReason = campaignOutreachReasonLabel(state, waitingForTargetCollaborationQuota, t);
  const response = campaignCreatorResponseSummary(state);
  const none = <span aria-hidden="true">—</span>;

  return (
    <tr>
      <td>
        <TkPersonCell
          name={displayName}
          detail={`${handle} · ${state.market}`}
          avatarSrc={profile?.avatarUrl ? resolveWebMediaSrc(profile.avatarUrl) : null}
          openLabel={t("ecommerce.affiliateWorkspace.openCreatorDetail")}
          onOpen={onOpen}
        />
      </td>
      <td className="tk-v1-table-cell-numeric">
        {followerCount == null ? none : formatNumber(followerCount)}
      </td>
      <td>
        <TkCellStack
          primary={
            <TkBadge tone={DISPOSITION_TONE[disposition] ?? "neutral"}>
              {t(`ecommerce.affiliateCampaign.disposition.${disposition}`)}
            </TkBadge>
          }
          secondary={outreachReason}
          secondaryTitle={state.decisionReason ?? undefined}
        />
      </td>
      <td>{state.reachedOutAt ? formatDateTime(state.reachedOutAt) : none}</td>
      <td>
        <TkCellStack
          primary={
            response.kind === "replied" && response.repliedAt
              ? t("ecommerce.affiliateCampaign.responseReplied")
              : response.kind === "collaborating"
                ? t("ecommerce.affiliateCampaign.responseCollaborating", {
                    count: response.activeCollaborationCount,
                  })
                : response.kind === "awaiting"
                  ? t("ecommerce.affiliateCampaign.responseAwaiting")
                  : none
          }
          secondary={
            response.kind === "replied" && response.repliedAt
              ? formatDateTime(response.repliedAt)
              : response.pendingWorkCount > 0
                ? t("ecommerce.affiliateCampaign.responsePendingWork", {
                    count: response.pendingWorkCount,
                  })
                : undefined
          }
        />
      </td>
      {state.selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.CreatorList ? (
        <td>{t("ecommerce.affiliateCampaign.creatorList.notScreened")}</td>
      ) : state.selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules ? (
        <td>
          <TkCellStack
            primary={campaignRuleMatchLabel(state.filterResult, t)}
            secondary={
              state.providerOrdinal != null
                ? t("ecommerce.affiliateCampaign.providerPagePosition", {
                    page: (state.providerPageSequence ?? 0) + 1,
                    rank: state.providerOrdinal,
                  })
                : undefined
            }
          />
        </td>
      ) : (
        <TkHoverTip as="td"
          label={[
            t("ecommerce.affiliateCampaign.preApprovalModel", {
              model: state.preApprovalModelVersion ?? "—",
            }),
            state.preApprovalObservedAt
              ? t("ecommerce.affiliateCampaign.preApprovalObservedAt", {
                  date: formatDateTime(state.preApprovalObservedAt),
                })
              : t("ecommerce.affiliateCampaign.performancePending"),
            t("ecommerce.affiliateCampaign.preApprovalDisclaimer"),
          ].join("\n")}
        >
          <TkCellStack
            primary={`${campaignPreApprovalOutcomeLabel(state.preApproved, t)}${
              state.preApprovalProbability != null
                ? ` ${formatProbability(state.preApprovalProbability)}`
                : ""
            }`}
            secondary={
              state.preApprovalCutoff != null
                ? t("ecommerce.affiliateCampaign.preApprovalCutoffLine", {
                    cutoff: formatProbability(state.preApprovalCutoff),
                  })
                : undefined
            }
          />
        </TkHoverTip>
      )}
    </tr>
  );
}

/**
 * A multi-choice filter in a popover (`TkPopover`): it closes on a press outside and on Escape,
 * and when the workspace tab it belongs to is left.
 */
export function CampaignStateFilterGroup<T extends string>({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  selected: readonly T[];
  onToggle: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const workspaceTab = useWorkspaceTab();

  useEffect(() => {
    if (!workspaceTab.active) return;
    return () => setOpen(false);
  }, [workspaceTab.active]);

  return (
    <TkPopover
      label={label}
      open={open}
      onOpenChange={setOpen}
      trigger={(props) => (
        <TkButton {...props} variant="secondary">
          {label}
          <TkBadge tone={selected.length > 0 ? "info" : "neutral"}>
            {selected.length || "—"}
          </TkBadge>
        </TkButton>
      )}
    >
      <TkFormStack gap="sm" role="group" aria-label={label}>
        {options.map((option) => (
          <TkCheckbox
            key={option.value}
            label={option.label}
            checked={selected.includes(option.value)}
            onChange={() => onToggle(option.value)}
          />
        ))}
      </TkFormStack>
    </TkPopover>
  );
}
