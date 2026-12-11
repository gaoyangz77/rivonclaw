import { useTranslation } from "react-i18next";

import { GQL } from "@rivonclaw/core";

import {
  TkButton,
  TkModalHeader,
  TkBadge,
  TkText,
} from "../../../components/design-system/index.js";

import { AffiliateCampaignGuidanceToggle } from "../components/AffiliateCampaignGuidance.js";

import { AffiliateCampaignCreatorListToggle } from "../components/AffiliateCampaignCreatorList.js";

import { campaignSkipsDirectMessage } from "../affiliate-campaign-form.js";
import {
  campaignStatusLabel,
  campaignStatusTone,
  isTerminalCampaignStatus,
} from "../affiliate-campaign-view.js";

import type { AffiliateCampaignWizard } from "../hooks/useAffiliateCampaignWizard.js";
import type { CampaignActions } from "../hooks/useCampaignActions.js";
import type { CampaignDetail } from "../hooks/useCampaignDetail.js";

/** The detail dialog's title band: status, the toggles that open the texts, and the Campaign's actions. */
export function CampaignDetailHeader({
  selectedCampaign,
  detail,
  actions,
  openEdit,
}: {
  selectedCampaign: GQL.AffiliateCampaign;
  detail: CampaignDetail;
  actions: CampaignActions;
  openEdit: AffiliateCampaignWizard["openEdit"];
}) {
  const { t } = useTranslation();
  const {
    messageTemplateOpen,
    setMessageTemplateOpen,
    invitationTextOpen,
    setInvitationTextOpen,
    selectedCampaignIsCreatorList,
    creatorListOpen,
    selectedCreatorListProgress,
    setCreatorListOpen,
    guidanceChecklistOpen,
    selectedCampaignInterpretation,
    setGuidanceChecklistOpen,
    selectionReadiness,
  } = detail;
  const {
    duplicateCampaignState,
    copyCampaign,
    statusMutationState,
    archiveCampaign,
    deleteDraftState,
    deleteDraftCampaign,
    changeStatus,
  } = actions;
  return (
    <>
      <TkModalHeader
        title={selectedCampaign.name}
        meta={
          <>
            <TkBadge tone={campaignStatusTone(selectedCampaign.status)}>
              {campaignStatusLabel(selectedCampaign.status, t)}
            </TkBadge>
            <TkText tone="muted" size="supporting">
              {t("ecommerce.affiliateCampaign.templateVersion", {
                version: selectedCampaign.templateVersion,
              })}
            </TkText>
          </>
        }
        actions={
          <>
            {campaignSkipsDirectMessage(selectedCampaign.firstTouchMode) ? null : (
              <TkButton
                type="button"
                variant="secondary"
                size="sm"
                aria-expanded={messageTemplateOpen}
                onClick={() => setMessageTemplateOpen((open) => !open)}
              >
                {messageTemplateOpen
                  ? t("ecommerce.affiliateCampaign.hideFirstMessage")
                  : t("ecommerce.affiliateCampaign.viewFirstMessage")}
              </TkButton>
            )}
            {selectedCampaign.collaborationInvitationText && (
              <TkButton
                type="button"
                variant="secondary"
                size="sm"
                aria-expanded={invitationTextOpen}
                onClick={() => setInvitationTextOpen((open) => !open)}
              >
                {invitationTextOpen
                  ? t("ecommerce.affiliateCampaign.hideInvitationText")
                  : t("ecommerce.affiliateCampaign.viewInvitationText")}
              </TkButton>
            )}
            {selectedCampaignIsCreatorList && (
              <AffiliateCampaignCreatorListToggle
                open={creatorListOpen}
                progress={selectedCreatorListProgress}
                onToggle={() => setCreatorListOpen((open) => !open)}
              />
            )}
            {selectedCampaign.searchPlanGuidance?.trim() && (
              <AffiliateCampaignGuidanceToggle
                open={guidanceChecklistOpen}
                checklist={selectedCampaignInterpretation?.checklist ?? null}
                onToggle={() => setGuidanceChecklistOpen((open) => !open)}
              />
            )}
            {!isTerminalCampaignStatus(selectedCampaign.status) && (
              <TkButton
                type="button"
                variant="secondary"
                onClick={() => openEdit(selectedCampaign)}
              >
                {t("ecommerce.affiliateCampaign.edit")}
              </TkButton>
            )}
            <TkButton
              type="button"
              variant="secondary"
              disabled={duplicateCampaignState.loading}
              onClick={() => void copyCampaign(selectedCampaign)}
            >
              {t("ecommerce.affiliateCampaign.copyCampaign")}
            </TkButton>
            {selectedCampaign.status !== GQL.AffiliateCampaignStatus.Archived && (
              <TkButton
                type="button"
                variant="danger"
                disabled={statusMutationState.loading}
                onClick={() => archiveCampaign(selectedCampaign)}
              >
                {t("ecommerce.affiliateCampaign.archive")}
              </TkButton>
            )}
            {selectedCampaign.status === GQL.AffiliateCampaignStatus.Draft && (
              <TkButton
                type="button"
                variant="danger"
                disabled={deleteDraftState.loading}
                onClick={() => void deleteDraftCampaign(selectedCampaign)}
              >
                {t("ecommerce.affiliateCampaign.deleteDraft")}
              </TkButton>
            )}
            {!isTerminalCampaignStatus(selectedCampaign.status) && (
              <TkButton
                type="button"
                variant={
                  selectedCampaign.status === GQL.AffiliateCampaignStatus.Active
                    ? "secondary"
                    : "primary"
                }
                disabled={
                  statusMutationState.loading ||
                  (selectedCampaign.status !== GQL.AffiliateCampaignStatus.Active &&
                    selectionReadiness?.ready === false)
                }
                onClick={() => void changeStatus(selectedCampaign)}
              >
                {selectedCampaign.status === GQL.AffiliateCampaignStatus.Active
                  ? t("ecommerce.affiliateCampaign.pause")
                  : t("ecommerce.affiliateCampaign.reopen")}
              </TkButton>
            )}
          </>
        }
      />
    </>
  );
}
