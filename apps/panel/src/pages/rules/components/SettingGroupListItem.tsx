import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { SettingGroupDescriptor } from "../rules-types.js";
import { useSettingGroupData } from "../hooks/useSettingGroup.js";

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
  const { account, tally } = useSettingGroupData(descriptor);
  const stem = `shopSettings.groups.${descriptor.id}`;

  return (
    <li>
      <button
        type="button"
        className={`rules-group-item${selected ? " is-selected" : ""}`}
        aria-current={selected ? "true" : undefined}
        onClick={onSelect}
      >
        <strong>{t(`${stem}.title`)}</strong>
        <span className="rules-muted">
          {account
            ? t("shopSettings.groupList.withAccount", {
                following: tally.following,
                exceptions: tally.exceptions,
              })
            : t("shopSettings.groupList.withoutAccount")}
        </span>
      </button>
    </li>
  );
}

export const SettingGroupListItem = observer(SettingGroupListItemImpl) as typeof SettingGroupListItemImpl;
