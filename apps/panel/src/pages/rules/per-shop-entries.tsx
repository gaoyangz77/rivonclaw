import { PerShopSection } from "../../components/rules/PerShopSection.js";
import {
  registerPerShopEntry,
  type SettingGroupRegistration,
} from "../../components/rules/setting-group-registration.js";
import { UnpaidReachoutEditor } from "./components/UnpaidReachoutEditor.js";

/** Whether a shop reminds buyers of unpaid orders, and in how many stages. */
function UnpaidReachoutSection() {
  return (
    <PerShopSection
      id="csUnpaidReachout"
      Editor={UnpaidReachoutEditor}
      dialogSize="xl"
      describeCurrent={(shop, t) => {
        const customerService = shop.services?.customerService;
        return customerService?.unpaidOrderReachoutEnabled
          ? t("shopSettings.perShop.reachoutOn", {
              count: customerService.unpaidOrderReachoutStages?.length ?? 0,
            })
          : t("shopSettings.perShop.off");
      }}
    />
  );
}

/** The settings of the Customer Service rules page that exist only per shop, in list order. */
export const CUSTOMER_SERVICE_PER_SHOP_ENTRIES: readonly SettingGroupRegistration[] = [
  registerPerShopEntry("csUnpaidReachout", UnpaidReachoutSection),
];
