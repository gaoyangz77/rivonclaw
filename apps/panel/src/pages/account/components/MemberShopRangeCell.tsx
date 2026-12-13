import { useTranslation } from "react-i18next";
import { TkText } from "../../../components/design-system/index.js";
import { ShopScopeSummary } from "../../../components/ecommerce/ShopScopeSummary.js";
import type { MemberShopRange } from "../member-shop-range.js";

/** The shop-range column of the members table: the member's regions and shops, or who they follow. */
export function MemberShopRangeCell({ range }: { range: MemberShopRange }) {
  const { t } = useTranslation();
  switch (range.kind) {
    case "SCOPE":
      return <ShopScopeSummary regions={range.regions} shopIds={range.shopIds} />;
    case "FOLLOWS_BDS":
      return <>{t("subAccounts.shopRangeFollowsDevelopers", { count: range.developerCount })}</>;
    case "NOT_SET_UP":
      return (
        <TkText tone="muted" size="supporting">
          {t("subAccounts.shopRangeNotSetUp")}
        </TkText>
      );
    case "PENDING":
      return <TkText tone="muted">—</TkText>;
  }
}
