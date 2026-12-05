import { useTranslation } from "react-i18next";
import type { Shop } from "@rivonclaw/core/models";
import { formatShopRegionLabel } from "../../../lib/ecommerce-labels.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkFormStack,
  TkKeyValueList,
  TkTextArea,
} from "../../../components/design-system/index.js";
import { ShopAiStateBadge } from "../../../components/ecommerce/ShopAiStateBadge.js";
import { getAuthStatusBadgeTone } from "../tiktok-shops-utils.js";

interface TikTokShopOverviewTabProps {
  shop: Shop;
  editBusinessPrompt: string;
  onEditBusinessPrompt: (value: string) => void;
  savingSettings: boolean;
  onSaveBusinessPrompt: () => void;
}

export function TikTokShopOverviewTab({
  shop,
  editBusinessPrompt,
  onEditBusinessPrompt,
  savingSettings,
  onSaveBusinessPrompt,
}: TikTokShopOverviewTabProps) {
  const { t, i18n } = useTranslation();

  return (
    <TkFormStack>
      <TkKeyValueList
        items={[
          {
            id: "name",
            label: t("tiktokShops.tableHeaders.name"),
            value: shop.shopName,
            sensitive: true,
          },
          {
            id: "region",
            label: t("tiktokShops.tableHeaders.region"),
            value: formatShopRegionLabel(shop.region, t),
          },
          {
            id: "platform",
            label: t("tiktokShops.detail.platform"),
            value: shop.platform === "TIKTOK_SHOP" ? "TikTok Shop" : shop.platform,
          },
          {
            id: "auth",
            label: t("tiktokShops.tableHeaders.authStatus"),
            value: (
              <TkBadge tone={getAuthStatusBadgeTone(shop.authStatus)}>
                {t(`tiktokShops.authStatus_${shop.authStatus}`)}
              </TkBadge>
            ),
          },
          {
            id: "access",
            label: t("tiktokShops.detail.accessTokenExpiry"),
            value: formatLocalizedDateTime(shop.accessTokenExpiresAt, i18n.language),
          },
          {
            id: "refresh",
            label: t("tiktokShops.detail.refreshTokenExpiry"),
            value: formatLocalizedDateTime(shop.refreshTokenExpiresAt, i18n.language),
          },
          // AI state: read-only, changed on the rules pages
          {
            id: "cs",
            label: t("ecommerce.shopAi.customerService"),
            value: (
              <ShopAiStateBadge
                kind="customerService"
                enabled={shop.services?.customerService?.enabled ?? false}
              />
            ),
          },
          {
            id: "affiliate",
            label: t("ecommerce.shopAi.affiliate"),
            value: (
              <ShopAiStateBadge
                kind="affiliate"
                enabled={shop.services?.affiliateService?.enabled ?? false}
              />
            ),
          },
        ]}
      />

      <TkTextArea
        label={t("tiktokShops.detail.businessPrompt")}
        hint={t("tiktokShops.detail.businessPromptHint")}
        value={editBusinessPrompt}
        onChange={(e) => onEditBusinessPrompt(e.target.value)}
      />
      <TkCluster justify="end">
        <TkButton
          variant="primary"
          size="sm"
          onClick={onSaveBusinessPrompt}
          disabled={savingSettings}
        >
          {savingSettings ? t("common.loading") : t("common.save")}
        </TkButton>
      </TkCluster>
    </TkFormStack>
  );
}
