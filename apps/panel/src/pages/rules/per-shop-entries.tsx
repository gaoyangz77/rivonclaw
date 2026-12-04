import { observer } from "mobx-react-lite";
import { PerShopSection } from "../../components/rules/PerShopSection.js";
import {
  registerPerShopEntry,
  type SettingGroupRegistration,
} from "../../components/rules/setting-group-registration.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { RunProfileEditor } from "./components/RunProfileEditor.js";
import { UnpaidReachoutEditor } from "./components/UnpaidReachoutEditor.js";

/** Which run profile a shop's Customer Service AI uses; the account's default when the shop has none. */
const RunProfileSection = observer(function RunProfileSection() {
  const entityStore = useEntityStore();
  return (
    <PerShopSection
      id="csRunProfile"
      Editor={RunProfileEditor}
      describeCurrent={(shop, t) => {
        const profileId = shop.services?.customerService?.runProfileId;
        const profile = profileId ? entityStore.allRunProfiles.find((item) => item.id === profileId) : undefined;
        if (!profile) return t("shopSettings.perShop.accountDefault");
        return profile.userId
          ? profile.name
          : (t(`surfaces.systemNames.${profile.name}`, { defaultValue: profile.name }) as string);
      }}
    />
  );
});

/** Whether a shop reminds buyers of unpaid orders, and in how many stages. */
function UnpaidReachoutSection() {
  return (
    <PerShopSection
      id="csUnpaidReachout"
      Editor={UnpaidReachoutEditor}
      dialogWidth={960}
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
  registerPerShopEntry("csRunProfile", RunProfileSection),
  registerPerShopEntry("csUnpaidReachout", UnpaidReachoutSection),
];
