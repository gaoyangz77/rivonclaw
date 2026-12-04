import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkBadge } from "../design-system/index.js";
import { openPanelRoute } from "../../lib/open-route.js";
import { canSeeRoute } from "../../lib/permission-scope.js";
import { ROUTE_MAP, isRouteAvailableOnHost } from "../../routes.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";

export type ShopAiKind = "customerService" | "affiliate";

/** The page where each AI switch is changed (account setting plus shop exception). */
const RULES_PATH: Record<ShopAiKind, string> = {
  customerService: "/commerce/customer-service/rules",
  affiliate: "/commerce/affiliate/rules",
};

const RULES_HINT_KEY: Record<ShopAiKind, string> = {
  customerService: "ecommerce.shopAi.openCustomerServiceRules",
  affiliate: "ecommerce.shopAi.openAffiliateRules",
};

/**
 * Whether a shop's AI Customer Service / AI Affiliate is on. It only shows the state: the switch
 * lives on the rules page, which the badge opens when the signed-in account can reach it.
 */
export const ShopAiStateBadge = observer(function ShopAiStateBadge({
  kind,
  enabled,
}: {
  kind: ShopAiKind;
  enabled: boolean;
}) {
  const { t } = useTranslation();
  const user = useEntityStore().currentUser;
  const path = RULES_PATH[kind];
  const route = ROUTE_MAP.get(path);
  const canOpenRules =
    route !== undefined &&
    isRouteAvailableOnHost(route) &&
    canSeeRoute(
      route,
      user ? { isOwner: user.isOwner, permissionScopes: [...user.permissionScopes] } : null,
    );
  const label = enabled ? t("ecommerce.shopAi.on") : t("ecommerce.shopAi.off");
  const tone = enabled ? "success" : "neutral";

  if (!canOpenRules) return <TkBadge tone={tone}>{label}</TkBadge>;
  return (
    <TkBadge tone={tone} title={t(RULES_HINT_KEY[kind])} onClick={() => openPanelRoute(path)}>
      {label}
    </TkBadge>
  );
});
