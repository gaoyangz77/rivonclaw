import { useEffect, useState } from "react";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

/**
 * The draft of one shop's unpaid-order control group (the holdout experiment), which
 * `UnpaidOrderReachoutSettings` edits. It is seeded from the shop and re-seeded when the shop's
 * saved experiment settings change, so a save (which refreshes the shop) leaves the draft equal to
 * what is stored. The shop's reminders themselves are the `CS_UNPAID_ORDER_REACHOUT` setting group,
 * not part of this draft. Call it from an observer: it reads the shop from the store by id.
 */
export function useUnpaidExperimentDraft(shopId: string) {
  const entityStore = useEntityStore();
  const shop = entityStore.shops.find((item) => item.id === shopId) ?? null;
  const experiment = shop?.services?.customerService?.unpaidOrderReachoutExperiment;
  const [evaluationEnabled, setEvaluationEnabled] = useState(false);
  const [holdoutPercent, setHoldoutPercent] = useState("5");

  const savedEvaluationEnabled = experiment?.enabled;
  const savedHoldoutPercent = experiment?.holdoutPercent;

  useEffect(() => {
    if (!shop) return;
    setEvaluationEnabled(savedEvaluationEnabled ?? false);
    setHoldoutPercent(String(savedHoldoutPercent ?? 5));
    // The saved values above are the inputs; `shop` is only the guard for a shop that is gone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopId, savedEvaluationEnabled, savedHoldoutPercent]);

  return {
    evaluationEnabled,
    holdoutPercent,
    onEvaluationEnabledChange: setEvaluationEnabled,
    onHoldoutPercentChange: setHoldoutPercent,
  };
}
