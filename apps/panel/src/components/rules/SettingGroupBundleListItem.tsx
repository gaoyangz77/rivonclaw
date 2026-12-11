import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { SettingGroupDescriptor } from "./rules-types.js";
import { TkSelectableListItem } from "../design-system/index.js";
import { buildShopRows, tallyBundleRows } from "./rules-utils.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";

interface SettingGroupBundleListItemProps {
  id: string;
  descriptors: readonly SettingGroupDescriptor<any>[];
  selected: boolean;
  onSelect: () => void;
}

/**
 * One row of the group list for several groups shown as one item: the bundle's name and where the
 * account stands for all of them. The status line appears once every group has an account setting.
 */
function SettingGroupBundleListItemImpl({ id, descriptors, selected, onSelect }: SettingGroupBundleListItemProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const hasAccount = descriptors.every(
    (descriptor) => descriptor.readAccountSetting(entityStore.shopSettingDefaults) !== null,
  );
  const tally = tallyBundleRows(descriptors.map((descriptor) => buildShopRows(entityStore.shops, descriptor)));

  return (
    <TkSelectableListItem
      title={t(`shopSettings.bundles.${id}.title`)}
      description={
        hasAccount
          ? t("shopSettings.groupList.withAccount", { following: tally.following, exceptions: tally.exceptions })
          : undefined
      }
      selected={selected}
      onSelect={onSelect}
    />
  );
}

export const SettingGroupBundleListItem = observer(SettingGroupBundleListItemImpl);
