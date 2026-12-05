import { observer } from "mobx-react-lite";
import type { PerShopEditorProps } from "../../../components/rules/PerShopSection.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useUnpaidReachoutDraft } from "../hooks/useUnpaidReachoutDraft.js";
import { UnpaidOrderReachoutSettings } from "./UnpaidOrderReachoutSettings.js";

/**
 * One shop's unpaid-order reminders, in the dialog of the per-shop entry: the existing reminder
 * editor with its draft kept in `useUnpaidReachoutDraft`. The editor renders the dialog's body and,
 * while there are unsaved changes, its footer, and saves by itself.
 */
export const UnpaidReachoutEditor = observer(function UnpaidReachoutEditor({ shopId }: PerShopEditorProps) {
  const entityStore = useEntityStore();
  const draft = useUnpaidReachoutDraft(shopId);
  const shop = entityStore.shops.find((item) => item.id === shopId);
  if (!shop) return null;
  return <UnpaidOrderReachoutSettings shop={shop} {...draft} />;
});
