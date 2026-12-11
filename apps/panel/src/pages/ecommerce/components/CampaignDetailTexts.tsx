import { useTranslation } from "react-i18next";

import { GQL } from "@rivonclaw/core";

import {
  TkButton,
  TkInfoTip,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../../../components/design-system/index.js";

import { AffiliateCampaignGuidanceSummary } from "../components/AffiliateCampaignGuidance.js";

import { AffiliateCampaignCreatorListPanel } from "../components/AffiliateCampaignCreatorList.js";

import { campaignSkipsDirectMessage } from "../affiliate-campaign-form.js";

import type { CampaignDetail } from "../hooks/useCampaignDetail.js";

export function CampaignDetailTexts({
  selectedCampaign,
  detail,
}: {
  selectedCampaign: GQL.AffiliateCampaign;
  detail: CampaignDetail;
}) {
  const { t } = useTranslation();
  const {
    messageTemplateOpen,
    copyFirstMessage,
    invitationTextOpen,
    creatorListOpen,
    selectedCampaignIsCreatorList,
    selectedCreatorListProgress,
    latestExecution,
    guidanceChecklistOpen,
    guidanceInterpretationQuery,
    selectedCampaignInterpretation,
  } = detail;
  return (
    <>
      {messageTemplateOpen && !campaignSkipsDirectMessage(selectedCampaign.firstTouchMode) && (
        <TkPanel
          as="section"
          variant="subtle"
          padding="none"
          aria-label={t("ecommerce.affiliateCampaign.firstMessage")}
        >
          <TkPanelHeader
            title={
              <>
                {t("ecommerce.affiliateCampaign.firstMessage")}{" "}
                <TkInfoTip label={t("ecommerce.affiliateCampaign.firstMessageTooltip")} />
              </>
            }
            actions={
              <TkButton
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => void copyFirstMessage()}
              >
                {t("ecommerce.affiliateCampaign.copyFirstMessage")}
              </TkButton>
            }
          />
          <TkPanelBody>
            <TkText as="p" measure>
              {selectedCampaign.messageTemplateText}
            </TkText>
          </TkPanelBody>
        </TkPanel>
      )}

      {invitationTextOpen && selectedCampaign.collaborationInvitationText && (
        <TkPanel
          as="section"
          variant="subtle"
          padding="none"
          aria-label={t("ecommerce.affiliateCampaign.invitationText")}
        >
          <TkPanelHeader
            title={
              <>
                {t("ecommerce.affiliateCampaign.invitationText")}{" "}
                <TkInfoTip label={t("ecommerce.affiliateCampaign.invitationTextTooltip")} />
              </>
            }
          />
          <TkPanelBody>
            <TkText as="p" measure>
              {selectedCampaign.collaborationInvitationText}
            </TkText>
          </TkPanelBody>
        </TkPanel>
      )}

      {creatorListOpen && selectedCampaignIsCreatorList && (
        <AffiliateCampaignCreatorListPanel
          key={selectedCampaign.id}
          campaignId={selectedCampaign.id}
          progress={selectedCreatorListProgress}
          stopReason={latestExecution?.stopReason}
        />
      )}

      {guidanceChecklistOpen && selectedCampaign.searchPlanGuidance?.trim() && (
        <AffiliateCampaignGuidanceSummary
          loading={guidanceInterpretationQuery.loading && !selectedCampaignInterpretation}
          interpretation={selectedCampaignInterpretation}
        />
      )}
    </>
  );
}
