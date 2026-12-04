import { useCallback, useState } from "react";
import { GQL } from "@rivonclaw/core";
import { mapWithConcurrency } from "../../lib/map-with-concurrency.js";
import { shopIdsWithAiButNoRunner } from "../../lib/shop-ai-runner.js";
import { shopDisplayLabel } from "../../lib/shop-display.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { isPlanRefusal } from "../billing/PlanNotices.js";
import type { SettingGroupDescriptor } from "./rules-types.js";
import { isKnownSettingError, settingErrorKey } from "./rules-utils.js";
import { useRefreshRules } from "./useSettingGroup.js";

/** Shops written at once; the same limit the AI runner step uses. */
export const BULK_SAVE_CONCURRENCY = 4;

/** One shop that did not take the value, with why. Plain facts only. */
export interface BulkFailure {
  shopId: string;
  label: string;
  labelSensitive: boolean;
  /** Translation key of the reason. */
  reasonKey: string;
  /** The refusal itself when the plan refused the write, for the plan notice; otherwise null. */
  planRefusal: unknown;
}

export interface BulkSaveResult {
  saved: number;
  failures: BulkFailure[];
}

export interface BulkShopOwnState<TValue> {
  running: boolean;
  progress: { done: number; total: number } | null;
  /** What the last run did; null before the first run and after `reset`. */
  result: BulkSaveResult | null;
  /** Translation key of a failure that is not one shop's (the refresh that follows the writes). */
  errorKey: string | null;
  /** Write `value` as the own value of every named shop; resolves true when every shop took it. */
  save: (shopIds: readonly string[], value: TValue) => Promise<boolean>;
  /** Write the same value again to the shops that failed in the last run only. */
  retryFailed: () => Promise<boolean>;
  reset: () => void;
}

/**
 * Bulk "use its own value" for one setting group: the single-shop own-value save of
 * `entityStore.saveShopSettingOwn`, run over several shops a few at a time. One shop's failure
 * never stops the others; each is collected with its reason. It keeps only ids, plain values and
 * plain facts; every shop is looked up in the store by id at the moment it is written, so no store
 * node outlives a refresh. `runForShops` is the group's AI runner step (ADR-141), run once at the
 * end for the saved shops whose AI is now on.
 */
export function useBulkShopOwn<TValue>(
  descriptor: SettingGroupDescriptor<TValue>,
  runForShops: (shopIds: readonly string[]) => Promise<void>,
): BulkShopOwnState<TValue> {
  const entityStore = useEntityStore();
  const refresh = useRefreshRules();
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<BulkShopOwnState<TValue>["progress"]>(null);
  const [result, setResult] = useState<BulkSaveResult | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  // The value of the last run, kept so that a retry writes exactly what the first attempt wrote.
  const [lastValue, setLastValue] = useState<{ value: TValue } | null>(null);

  const execute = useCallback(
    async (shopIds: readonly string[], value: TValue, alreadySaved: number): Promise<boolean> => {
      const toServices = descriptor.toShopServicesInput;
      if (!toServices) throw new Error(`Setting group ${descriptor.id} cannot write a shop's own value`);
      const same = descriptor.equal ?? Object.is;
      // Plain facts first; each shop is looked up again by id when it is written.
      const labels = new Map(
        entityStore.shops.map((shop) => {
          const label = shopDisplayLabel(shop, shop.id);
          return [shop.id, { label: label.text, labelSensitive: label.sensitive }] as const;
        }),
      );
      const savedIds: string[] = [];
      const failures: BulkFailure[] = [];
      let done = 0;
      setRunning(true);
      setErrorKey(null);
      setResult(null);
      setLastValue({ value });
      setProgress({ done, total: shopIds.length });
      try {
        await mapWithConcurrency(shopIds, BULK_SAVE_CONCURRENCY, async (shopId) => {
          try {
            const shop = entityStore.shops.find((candidate) => candidate.id === shopId);
            if (!shop) throw new Error(`Shop ${shopId} not found`);
            const makeOwn = shop.settingSource(descriptor.group).mode !== GQL.ShopSettingSourceMode.Own;
            const valueChanged = !same(value, descriptor.readShopValue(shop));
            if (makeOwn || valueChanged) {
              await entityStore.saveShopSettingOwn({
                shopId,
                group: descriptor.group,
                makeOwn,
                services: valueChanged ? toServices(value) : null,
              });
            }
            savedIds.push(shopId);
          } catch (error) {
            // One shop's refusal is expected and shown with its reason; anything unclassified is also logged.
            const planRefused = isPlanRefusal(error);
            if (!planRefused && !isKnownSettingError(error)) {
              console.error("[shop-settings] bulk save failed for a shop", shopId, error);
            }
            failures.push({
              shopId,
              label: labels.get(shopId)?.label ?? shopId,
              labelSensitive: labels.get(shopId)?.labelSensitive ?? false,
              reasonKey: planRefused ? "shopSettings.bulk.planRefused" : settingErrorKey(error),
              planRefusal: planRefused ? error : null,
            });
          }
          done += 1;
          setProgress({ done, total: shopIds.length });
        });
        try {
          await refresh();
          // A shop saved with its AI on needs something to run it, as after a single save.
          const aiService = descriptor.aiService;
          if (aiService?.isOn(value)) {
            const saved = new Set(savedIds);
            await runForShops(
              shopIdsWithAiButNoRunner(entityStore.shops, aiService.service).filter((id) => saved.has(id)),
            );
          }
        } catch (error) {
          // The writes went through; the follow-up read or runner step failing is its own message.
          console.error("[shop-settings] refresh after the bulk save failed", error);
          setErrorKey("shopSettings.errors.generic");
        }
      } finally {
        setResult({ saved: alreadySaved + savedIds.length, failures });
        setProgress(null);
        setRunning(false);
      }
      return failures.length === 0;
    },
    [descriptor, entityStore, refresh, runForShops],
  );

  const save = useCallback(
    (shopIds: readonly string[], value: TValue) => execute(shopIds, value, 0),
    [execute],
  );

  const retryFailed = useCallback(async () => {
    if (!result || !lastValue || result.failures.length === 0) return true;
    return execute(
      result.failures.map((failure) => failure.shopId),
      lastValue.value,
      result.saved,
    );
  }, [execute, lastValue, result]);

  const reset = useCallback(() => {
    setResult(null);
    setErrorKey(null);
    setLastValue(null);
  }, []);

  return { running, progress, result, errorKey, save, retryFailed, reset };
}
