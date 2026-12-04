import { useTranslation } from "react-i18next";
import { TkSelectableListItem } from "../design-system/index.js";

interface PerShopEntryListItemProps {
  id: string;
  selected: boolean;
  onSelect: () => void;
}

/** One row of the list for a setting that is only set per shop. */
export function PerShopEntryListItem({ id, selected, onSelect }: PerShopEntryListItemProps) {
  const { t } = useTranslation();
  return (
    <TkSelectableListItem
      title={t(`shopSettings.perShop.${id}.title`)}
      description={t("shopSettings.perShop.state")}
      selected={selected}
      onSelect={onSelect}
    />
  );
}
