import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkFormStack,
  TkModal as Modal,
  TkModalBody,
  TkModalHeader,
  TkModalTabs,
  TkPrivate,
} from "../../../components/design-system/index.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { getAuthStatusBadgeTone } from "../tiktok-shops-utils.js";
import type { ModalTab } from "../tiktok-shops-types.js";
import { TikTokShopOverviewTab } from "./TikTokShopOverviewTab.js";
import { TikTokShopBillingTab } from "./TikTokShopBillingTab.js";
import { TikTokShopSessionsTab } from "./TikTokShopSessionsTab.js";

interface TikTokShopDetailModalProps {
  shopId: string | null;
  onClose: () => void;
  upgradePrompt: boolean;
  activeTab: ModalTab;
  onTabChange: (tab: ModalTab) => void;
  // Overview tab props
  editBusinessPrompt: string;
  onEditBusinessPrompt: (value: string) => void;
  savingSettings: boolean;
  onSaveBusinessPrompt: () => void;
}

/** A shop's record detail (README 6.19): name and status in the header, tabs for its subjects. */
export function TikTokShopDetailModal({
  shopId,
  onClose,
  upgradePrompt,
  activeTab,
  onTabChange,
  editBusinessPrompt,
  onEditBusinessPrompt,
  savingSettings,
  onSaveBusinessPrompt,
}: TikTokShopDetailModalProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const shop = shopId ? (entityStore.shops.find((item) => item.id === shopId) ?? null) : null;

  return (
    <Modal
      isOpen={!!shop}
      onClose={onClose}
      title={shop?.shopName ?? ""}
      hideHeader
      padding="none"
      size="2xl"
    >
      {shop && (
        <>
          <TkModalHeader
            title={<TkPrivate>{shop.shopName}</TkPrivate>}
            actions={
              <TkBadge tone={getAuthStatusBadgeTone(shop.authStatus)}>
                {t(`tiktokShops.authStatus_${shop.authStatus}`)}
              </TkBadge>
            }
          />
          <TkModalTabs
            idPrefix="tiktok-shop-detail"
            label={t("tiktokShops.modal.title", { defaultValue: shop.shopName })}
            items={[
              { id: "overview", label: t("tiktokShops.modal.tabs.overview") },
              { id: "billing", label: t("tiktokShops.modal.tabs.billing") },
              { id: "sessions", label: t("tiktokShops.modal.tabs.sessions") },
            ]}
            value={activeTab}
            onChange={(value) => onTabChange(value as ModalTab)}
          />
          <TkModalBody scroll>
            <TkFormStack>
              {upgradePrompt && <TkAlert tone="info">{t("tiktokShops.upgradeRequired")}</TkAlert>}

              {activeTab === "overview" && (
                <TikTokShopOverviewTab
                  shop={shop}
                  editBusinessPrompt={editBusinessPrompt}
                  onEditBusinessPrompt={onEditBusinessPrompt}
                  savingSettings={savingSettings}
                  onSaveBusinessPrompt={onSaveBusinessPrompt}
                />
              )}

              {activeTab === "billing" && <TikTokShopBillingTab shop={shop} />}

              {activeTab === "sessions" && <TikTokShopSessionsTab shop={shop} />}
            </TkFormStack>
          </TkModalBody>
        </>
      )}
    </Modal>
  );
}
