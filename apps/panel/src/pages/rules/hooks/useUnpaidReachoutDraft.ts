import { useEffect, useState } from "react";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

/** One reminder stage as the seller edits it: numbers stay text until they are saved. */
export interface UnpaidReachoutStageDraft {
  id?: string;
  enabled: boolean;
  delayMinutes: string;
  messageTemplate: string;
}

export function defaultUnpaidReachoutTemplate(region: string | null | undefined): string {
  const templates: Record<string, string> = {
    DE: "Hallo, ich sehe, dass Ihre Bestellung {{order_id}} mit {{product_count}} Artikel(n) noch unbezahlt ist. Wenn es beim Checkout oder Bezahlen ein Problem gab oder Sie noch Fragen zum Produkt haben, helfe ich gern.",
    ES: "Hola, veo que su pedido {{order_id}} con {{product_count}} artículo(s) aún está sin pagar. Si tuvo algún problema con el checkout o el pago, o si aún tiene dudas sobre el producto, con gusto le ayudo.",
    FR: "Bonjour, j’ai remarqué que votre commande {{order_id}} avec {{product_count}} article(s) n’est pas encore payée. Si vous avez eu un souci au paiement, ou si vous avez encore des questions sur le produit, je peux vous aider.",
    IT: "Ciao, ho notato che il tuo ordine {{order_id}} con {{product_count}} articolo/i risulta ancora non pagato. Se hai avuto problemi con checkout o pagamento, o hai ancora domande sul prodotto, sono qui per aiutarti.",
  };
  return (
    templates[region ?? ""] ??
    "Hi, I noticed your order {{order_id}} with {{product_count}} item(s) is still unpaid. If checkout or payment failed, or if you still have questions about the product, I am happy to help."
  );
}

/** The first stage a shop gets when its reminders are turned on with none set up. */
export function firstUnpaidReachoutStage(region: string | null | undefined): UnpaidReachoutStageDraft {
  return {
    enabled: true,
    delayMinutes: region === "MX" ? "1440" : "3",
    messageTemplate: defaultUnpaidReachoutTemplate(region),
  };
}

/**
 * The draft of one shop's unpaid-order reminders, which `UnpaidOrderReachoutSettings` edits. It is
 * seeded from the shop and re-seeded when the shop's saved reminders change, so a save (which
 * refreshes the shop) leaves the draft equal to what is stored. Call it from an observer: it reads
 * the shop from the store by id.
 */
export function useUnpaidReachoutDraft(shopId: string) {
  const entityStore = useEntityStore();
  const shop = entityStore.shops.find((item) => item.id === shopId) ?? null;
  const customerService = shop?.services?.customerService;
  const [enabled, setEnabled] = useState(false);
  const [stages, setStages] = useState<UnpaidReachoutStageDraft[]>([]);
  const [evaluationEnabled, setEvaluationEnabled] = useState(false);
  const [holdoutPercent, setHoldoutPercent] = useState("5");

  const savedEnabled = customerService?.unpaidOrderReachoutEnabled;
  const savedStages = customerService?.unpaidOrderReachoutStages;
  const savedEvaluationEnabled = customerService?.unpaidOrderReachoutExperiment?.enabled;
  const savedHoldoutPercent = customerService?.unpaidOrderReachoutExperiment?.holdoutPercent;

  useEffect(() => {
    if (!shop) return;
    setEnabled(savedEnabled ?? false);
    setStages(
      (savedStages ?? []).map((stage) => ({
        id: stage.id,
        enabled: stage.enabled,
        delayMinutes: String(stage.delayMinutes),
        messageTemplate: stage.messageTemplate,
      })),
    );
    setEvaluationEnabled(savedEvaluationEnabled ?? false);
    setHoldoutPercent(String(savedHoldoutPercent ?? 5));
    // The saved values above are the inputs; `shop` is only the guard for a shop that is gone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopId, savedEnabled, savedStages, savedEvaluationEnabled, savedHoldoutPercent]);

  const region = shop?.region;
  function onEnabledChange(next: boolean) {
    setEnabled(next);
    // Turned on with nothing to send: start from one stage, worded for the shop's market.
    if (next && stages.length === 0) setStages([firstUnpaidReachoutStage(region)]);
  }

  return {
    enabled,
    stages,
    evaluationEnabled,
    holdoutPercent,
    onEnabledChange,
    onStagesChange: setStages,
    onEvaluationEnabledChange: setEvaluationEnabled,
    onHoldoutPercentChange: setHoldoutPercent,
  };
}
