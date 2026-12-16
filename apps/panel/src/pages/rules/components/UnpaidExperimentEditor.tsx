import { observer } from "mobx-react-lite";
import type { PerShopEditorProps } from "../../../components/rules/PerShopSection.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useUnpaidExperimentDraft } from "../hooks/useUnpaidExperimentDraft.js";
import { UnpaidOrderReachoutSettings } from "./UnpaidOrderReachoutSettings.js";

/**
 * One shop's unpaid-order experiments, in the dialog of the per-shop entry: the control group and
 * the configuration experiment, with the control group's draft kept in `useUnpaidExperimentDraft`.
 * The editor renders the dialog's body and, while there are unsaved changes, its footer, and saves
 * by itself. The shop's reminders are not edited here; they are the unpaid-order setting group.
 */
export const UnpaidExperimentEditor = observer(function UnpaidExperimentEditor({ shopId }: PerShopEditorProps) {
  const entityStore = useEntityStore();
  const draft = useUnpaidExperimentDraft(shopId);
  const shop = entityStore.shops.find((item) => item.id === shopId);
  if (!shop) return null;
  return <UnpaidOrderReachoutSettings shop={shop} {...draft} />;
});
