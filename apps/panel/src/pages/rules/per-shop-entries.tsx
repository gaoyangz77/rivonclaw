import { PerShopSection } from "../../components/rules/PerShopSection.js";
import {
  registerPerShopEntry,
  type SettingGroupRegistration,
} from "../../components/rules/setting-group-registration.js";
import { UnpaidExperimentEditor } from "./components/UnpaidExperimentEditor.js";

/** A shop's unpaid-order experiments: the control group and the configuration experiment. */
function UnpaidExperimentSection() {
  return (
    <PerShopSection
      id="csUnpaidExperiment"
      Editor={UnpaidExperimentEditor}
      dialogSize="xl"
      describeCurrent={(shop, t) => {
        const experiment = shop.services?.customerService?.unpaidOrderReachoutExperiment;
        return experiment?.enabled
          ? t("shopSettings.perShop.experimentOn", { percent: experiment.holdoutPercent })
          : t("shopSettings.perShop.off");
      }}
    />
  );
}

/** The settings of the Customer Service rules page that exist only per shop, in list order. */
export const CUSTOMER_SERVICE_PER_SHOP_ENTRIES: readonly SettingGroupRegistration[] = [
  registerPerShopEntry("csUnpaidExperiment", UnpaidExperimentSection),
];
