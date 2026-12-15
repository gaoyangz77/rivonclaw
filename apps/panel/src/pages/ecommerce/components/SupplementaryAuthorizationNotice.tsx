import { useTranslation } from "react-i18next";
import type { Shop } from "@rivonclaw/core/models";
import { TkAlert } from "../../../components/design-system/index.js";
import {
  pendingSupplementaryAuthorizations,
  pendingSupplementaryFeatures,
  supplementaryFeatureLabel,
} from "../shop-supplementary-authorization.js";

interface SupplementaryAuthorizationNoticeProps {
  shops: readonly Shop[];
}

/**
 * The store list's notice for stores that still lack an extra TikTok authorization (ADR-176):
 * not given yet, expired or canceled. It states how many stores and which features, and goes away
 * once every store is authorized.
 */
export function SupplementaryAuthorizationNotice({ shops }: SupplementaryAuthorizationNoticeProps) {
  const { t } = useTranslation();
  const pendingShops = shops.filter((shop) => pendingSupplementaryAuthorizations(shop).length > 0);
  if (pendingShops.length === 0) return null;
  return (
    <TkAlert
      tone="info"
      role="status"
      title={t("ecommerce.supplementaryAuth.banner.title", {
        number: pendingShops.length,
        feature: supplementaryFeatureLabel(t, pendingSupplementaryFeatures(pendingShops)),
      })}
    >
      {t("ecommerce.supplementaryAuth.banner.body")}
    </TkAlert>
  );
}
