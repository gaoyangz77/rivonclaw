import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { TkAlert, TkGuideImage, TkStack } from "../design-system/index.js";
import accountTypeGuideUrl from "../../assets/guides/tiktok-cross-border-account-type.png";

/**
 * TikTok's US authorize page first asks for an account type. A Chinese cross-border seller who
 * picks "North America seller" lands on the US seller login and the authorization never returns.
 * Other markets (MX cross-border) use a different TikTok page and get no guide.
 */
export function needsCrossBorderAccountTypeGuide(
  platform: string,
  market: string,
  sellerType: string,
): boolean {
  return (
    platform === GQL.PlatformType.TiktokShop &&
    market === GQL.PlatformMarket.Us &&
    sellerType === GQL.PlatformSellerType.CrossBorder
  );
}

export function CrossBorderAccountTypeGuide() {
  const { t } = useTranslation();
  return (
    <TkAlert tone="info" title={t("ecommerce.addShopModal.crossBorderGuide.title")}>
      <TkStack gap="sm">
        <span>{t("ecommerce.addShopModal.crossBorderGuide.body")}</span>
        <TkGuideImage
          src={accountTypeGuideUrl}
          alt={t("ecommerce.addShopModal.crossBorderGuide.imageAlt")}
          enlargeLabel={t("ecommerce.addShopModal.crossBorderGuide.enlarge")}
          closeLabel={t("common.close")}
        />
      </TkStack>
    </TkAlert>
  );
}
