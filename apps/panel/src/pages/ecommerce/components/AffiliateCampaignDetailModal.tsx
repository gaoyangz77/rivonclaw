import { LoadedListBackToTop } from "../../../components/navigation/LoadedListBackToTop.js";

import { useTranslation } from "react-i18next";

import { GQL } from "@rivonclaw/core";

import { TkModal as Modal } from "../../../components/design-system/index.js";

import {
  TkFormStack,
  TkModalBody,
  usePrivacyMode,
} from "../../../components/design-system/index.js";

import { useEntityStore } from "../../../store/EntityStoreProvider.js";

import { CreatorRelationshipDetailModal } from "../AffiliateManagementPage.js";
import { AffiliateCampaignLowYieldNotice } from "../components/AffiliateCampaignLowYieldNotice.js";

import { campaignShopDisplayName, maskedIfSensitive } from "../affiliate-campaign-view.js";

import { CampaignDetailHeader } from "./CampaignDetailHeader.js";
import { CampaignDetailOverview } from "./CampaignDetailOverview.js";
import { CampaignDetailStats } from "./CampaignDetailStats.js";
import { CampaignDetailTexts } from "./CampaignDetailTexts.js";
import { CampaignSearchWorkspace } from "./CampaignSearchWorkspace.js";
import type { AffiliateCampaignWizard } from "../hooks/useAffiliateCampaignWizard.js";
import type { CampaignActions } from "../hooks/useCampaignActions.js";
import type { CampaignDetail } from "../hooks/useCampaignDetail.js";

type PanelShop = ReturnType<typeof useEntityStore>["shops"][number];

/** The open Campaign's detail dialog and the Creator relationship dialog opened from its table. */
export function AffiliateCampaignDetailModal({
  detail,
  actions,
  shops,
  openEdit,
  onClose,
}: {
  detail: CampaignDetail;
  actions: CampaignActions;
  shops: readonly PanelShop[];
  openEdit: AffiliateCampaignWizard["openEdit"];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const {
    selectedCampaign,
    selectedCreatorDetail,
    setSelectedCreatorDetail,
    searchWorkspaceView,
    activeSearchPlanPageBuffer,
    activeCreatorStatePageBuffer,
  } = detail;
  const selectedCampaignShop = shops.find((shop) => shop.id === selectedCampaign?.shopId);
  const selectedCampaignShopLabel = campaignShopDisplayName(
    selectedCampaignShop,
    selectedCampaign?.shopId ?? "",
  );

  return (
    <>
      <Modal
        isOpen={Boolean(selectedCampaign)}
        onClose={onClose}
        title={
          selectedCampaign
            ? `${selectedCampaign.name} - ${maskedIfSensitive(
                selectedCampaignShopLabel.text,
                selectedCampaignShopLabel.sensitive,
                privacyMode,
              )}`
            : t("ecommerce.affiliateCampaign.detailTitle")
        }
        hideHeader
        padding="none"
        size="2xl"
        portal
        className="affiliate-campaign-detail-modal"
      >
        {selectedCampaign && (
          <>
            <CampaignDetailHeader
              selectedCampaign={selectedCampaign}
              detail={detail}
              actions={actions}
              openEdit={openEdit}
            />
            <TkModalBody scroll>
              <LoadedListBackToTop
                enabled={
                  searchWorkspaceView === "conditions"
                    ? activeSearchPlanPageBuffer.loadedMore
                    : activeCreatorStatePageBuffer.loadedMore
                }
              />
              <TkFormStack gap="lg">
                {selectedCampaign.searchYield.needsAttention && (
                  <AffiliateCampaignLowYieldNotice
                    facts={{
                      zeroYieldRounds: selectedCampaign.searchYield.zeroYieldRounds,
                      scanned: selectedCampaign.searchYield.scanned,
                      slowedUntil: selectedCampaign.searchYield.slowedUntil,
                    }}
                    keeping={actions.acknowledgeLowYieldState.loading}
                    onEdit={() => openEdit(selectedCampaign)}
                    onKeep={() => void actions.keepLowYieldCampaign(selectedCampaign.id)}
                  />
                )}
                <CampaignDetailOverview
                  selectedCampaign={selectedCampaign}
                  detail={detail}
                  shops={shops}
                />
                <CampaignDetailTexts selectedCampaign={selectedCampaign} detail={detail} />
                <CampaignDetailStats
                  selectedCampaign={selectedCampaign}
                  detail={detail}
                  openEdit={openEdit}
                />
                <CampaignSearchWorkspace
                  selectedCampaign={selectedCampaign}
                  detail={detail}
                  actions={actions}
                />
              </TkFormStack>
            </TkModalBody>
          </>
        )}
      </Modal>

      {selectedCreatorDetail && (
        <CreatorRelationshipDetailModal
          item={selectedCreatorDetail}
          selectedShopId={selectedCampaign?.shopId ?? ""}
          // Campaigns are supervision work: a BD-only member never reaches this page.
          businessDeveloperOnly={false}
          onClose={() => setSelectedCreatorDetail(null)}
        />
      )}
    </>
  );
}
