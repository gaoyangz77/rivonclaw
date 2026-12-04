import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { SettingGroupDescriptor } from "./rules-types.js";
import { TkSelectableListItem } from "../design-system/index.js";
import { useSettingGroupData } from "./useSettingGroup.js";

interface SettingGroupListItemProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  selected: boolean;
  onSelect: () => void;
}

/** One row of the group list: the group's name and where the account stands for it. */
function SettingGroupListItemImpl<TValue>({
  descriptor,
  selected,
  onSelect,
}: SettingGroupListItemProps<TValue>) {
  const { t } = useTranslation();
  const { account, rows, tally } = useSettingGroupData(descriptor);
  const stem = `shopSettings.groups.${descriptor.id}`;

  return (
    <TkSelectableListItem
      title={t(`${stem}.title`)}
      description={
        account
          ? (descriptor.describeAccountState?.(account, rows, t) ??
            t("shopSettings.groupList.withAccount", {
              following: tally.following,
              exceptions: tally.exceptions,
            }))
          : t("shopSettings.groupList.withoutAccount")
      }
      selected={selected}
      onSelect={onSelect}
    />
  );
}

export const SettingGroupListItem = observer(SettingGroupListItemImpl) as typeof SettingGroupListItemImpl;
