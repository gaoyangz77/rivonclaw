import { useCallback, useState } from "react";
import { DeviceIdUnavailableError } from "../../lib/my-device-id.js";
import { backendExecutorErrorKey } from "../../lib/backend-executor-errors.js";
import { hostSupports } from "../../host/index.js";
import { mapWithConcurrency } from "../../lib/map-with-concurrency.js";
import { shopIdsWithAiButNoRunner } from "../../lib/shop-ai-runner.js";
import { shopDisplayLabel } from "../../lib/shop-display.js";
import { ShopAiRunnerUnavailableError } from "../../store/shop-ai-runner-actions.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import type { SettingGroupDescriptor } from "./rules-types.js";

/** Shops started at once. */
const RUNNER_CONCURRENCY = 4;

/** One shop whose AI could not be given a runner, with the reason as a translation key. */
export interface RunnerFailure {
  shopId: string;
  label: string;
  labelSensitive: boolean;
  reasonKey: string;
}

export interface AiRunnerState {
  /** The group is an AI switch, so the runner step applies. */
  applies: boolean;
  /** Shops whose AI is on and that nothing runs yet. */
  missing: number;
  running: boolean;
  progress: { done: number; total: number } | null;
  failures: RunnerFailure[];
  /** Start a runner for the named shops; failures are collected, never thrown. */
  runForShops: (shopIds: readonly string[]) => Promise<void>;
  /** Start a runner for every shop that has AI on and none. */
  runForMissing: () => Promise<void>;
}

/** The reason a shop's runner could not be started, and whether it is one the seller can act on. */
function failureOf(error: unknown): { reasonKey: string; known: boolean } {
  if (error instanceof ShopAiRunnerUnavailableError) {
    return { reasonKey: "ecommerce.backendExecutor.unavailable", known: true };
  }
  if (error instanceof DeviceIdUnavailableError) {
    return { reasonKey: "shopSettings.runner.noComputer", known: true };
  }
  const executorKey = backendExecutorErrorKey(error);
  if (executorKey) return { reasonKey: executorKey, known: true };
  return { reasonKey: "shopSettings.runner.failed", known: false };
}

/**
 * The runner step of an AI switch group (ADR-141): count the shops whose AI is on with nothing to
 * run it, start a runner for them with the shared store action, and report progress and the shops
 * that failed. Must run inside an `observer` component; it keeps only ids and plain facts.
 */
export function useAiRunner<TValue>(descriptor: SettingGroupDescriptor<TValue>): AiRunnerState {
  const entityStore = useEntityStore();
  const aiService = descriptor.aiService;
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<AiRunnerState["progress"]>(null);
  const [failures, setFailures] = useState<RunnerFailure[]>([]);

  const missing = aiService ? shopIdsWithAiButNoRunner(entityStore.shops, aiService.service).length : 0;

  const runForShops = useCallback(
    async (shopIds: readonly string[]) => {
      if (!aiService || shopIds.length === 0) return;
      // Plain facts first: the shops are looked up again by the store action, by id.
      const labels = new Map(
        entityStore.shops.map((shop) => {
          const label = shopDisplayLabel(shop, shop.id);
          return [shop.id, { label: label.text, labelSensitive: label.sensitive }] as const;
        }),
      );
      // The cloud runner takes a whole account's Affiliate work with each assignment, so those calls go one by one.
      const limit =
        aiService.service === "AFFILIATE" && !hostSupports("csBridge") ? 1 : RUNNER_CONCURRENCY;
      const failed: RunnerFailure[] = [];
      setRunning(true);
      setFailures([]);
      setProgress({ done: 0, total: shopIds.length });
      let done = 0;
      try {
        await mapWithConcurrency(shopIds, limit, async (shopId) => {
          try {
            await entityStore.ensureShopAiRunner(shopId, aiService.service);
          } catch (error) {
            // Per-shop refusals are expected (the escalation channel may not be on the cloud yet):
            // each one is shown with its reason. Anything else is also logged.
            const { reasonKey, known } = failureOf(error);
            if (!known) console.error("[shop-settings] starting the AI runner failed", shopId, error);
            failed.push({
              shopId,
              label: labels.get(shopId)?.label ?? shopId,
              labelSensitive: labels.get(shopId)?.labelSensitive ?? false,
              reasonKey,
            });
          }
          done += 1;
          setProgress({ done, total: shopIds.length });
        });
        await entityStore.fetchShops();
      } finally {
        setFailures(failed);
        setProgress(null);
        setRunning(false);
      }
    },
    [aiService, entityStore],
  );

  const runForMissing = useCallback(async () => {
    if (!aiService) return;
    await runForShops(shopIdsWithAiButNoRunner(entityStore.shops, aiService.service));
  }, [aiService, entityStore, runForShops]);

  return { applies: !!aiService, missing, running, progress, failures, runForShops, runForMissing };
}
