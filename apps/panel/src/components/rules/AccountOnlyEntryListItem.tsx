import { useTranslation } from "react-i18next";
import { TkSelectableListItem } from "../design-system/index.js";

interface AccountOnlyEntryListItemProps {
  id: string;
  selected: boolean;
  onSelect: () => void;
}

/** One row of the list for a setting that holds for the whole account, without shop exceptions. */
export function AccountOnlyEntryListItem({ id, selected, onSelect }: AccountOnlyEntryListItemProps) {
  const { t } = useTranslation();
  return (
    <TkSelectableListItem
      title={t(`shopSettings.accountOnly.${id}.title`)}
      description={t(`shopSettings.accountOnly.${id}.summary`)}
      selected={selected}
      onSelect={onSelect}
    />
  );
}
