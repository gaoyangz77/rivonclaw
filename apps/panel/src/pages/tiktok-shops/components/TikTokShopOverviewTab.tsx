import { useTranslation } from "react-i18next";
import type { Shop } from "@rivonclaw/core/models";
import { formatShopRegionLabel } from "../../../lib/ecommerce-labels.js";
import { getAuthStatusBadgeClass } from "../tiktok-shops-utils.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";
import { TkButton, TkCluster, TkPrivate } from "../../../components/design-system/index.js";
import { ShopAiStateBadge } from "../../../components/ecommerce/ShopAiStateBadge.js";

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
    <div className="shop-detail-section">
      {/* Shop Info */}
      <div className="shop-detail-grid">
        <div className="shop-detail-field">
          <span className="form-label-block">{t("tiktokShops.tableHeaders.name")}</span>
          <TkPrivate>{shop.shopName}</TkPrivate>
        </div>
        <div className="shop-detail-field">
          <span className="form-label-block">{t("tiktokShops.tableHeaders.region")}</span>
          <span>{formatShopRegionLabel(shop.region, t)}</span>
        </div>
        <div className="shop-detail-field">
          <span className="form-label-block">{t("tiktokShops.detail.platform")}</span>
          <span>{shop.platform === "TIKTOK_SHOP" ? "TikTok Shop" : shop.platform}</span>
        </div>
        <div className="shop-detail-field">
          <span className="form-label-block">{t("tiktokShops.tableHeaders.authStatus")}</span>
          <span className={getAuthStatusBadgeClass(shop.authStatus)}>
            {t(`tiktokShops.authStatus_${shop.authStatus}`)}
          </span>
        </div>
      </div>

      {/* Token Info */}
      <div className="shop-detail-grid">
        <div className="shop-detail-field">
          <span className="form-label-block">{t("tiktokShops.detail.accessTokenExpiry")}</span>
          <span>{formatLocalizedDateTime(shop.accessTokenExpiresAt, i18n.language)}</span>
        </div>
        <div className="shop-detail-field">
          <span className="form-label-block">{t("tiktokShops.detail.refreshTokenExpiry")}</span>
          <span>{formatLocalizedDateTime(shop.refreshTokenExpiresAt, i18n.language)}</span>
        </div>
      </div>

      {/* AI state: read-only, changed on the rules pages */}
      <div className="shop-detail-grid">
        <div className="shop-detail-field">
          <span className="form-label-block">{t("ecommerce.shopAi.customerService")}</span>
          <ShopAiStateBadge
            kind="customerService"
            enabled={shop.services?.customerService?.enabled ?? false}
          />
        </div>
        <div className="shop-detail-field">
          <span className="form-label-block">{t("ecommerce.shopAi.affiliate")}</span>
          <ShopAiStateBadge
            kind="affiliate"
            enabled={shop.services?.affiliateService?.enabled ?? false}
          />
        </div>
      </div>

      {/* Business Prompt */}
      <div>
        <label className="form-label-block">{t("tiktokShops.detail.businessPrompt")}</label>
        <div className="form-hint">{t("tiktokShops.detail.businessPromptHint")}</div>
        <textarea
          className="input-full textarea-resize-vertical shop-prompt-textarea"
          value={editBusinessPrompt}
          onChange={(e) => onEditBusinessPrompt(e.target.value)}
          rows={4}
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
      </div>
    </div>
  );
}
