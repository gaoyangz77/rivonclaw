import { useCallback, useEffect, useRef, useState } from "react";
import { GQL } from "@rivonclaw/core";
import { shopIdsWithAiButNoRunner } from "../../lib/shop-ai-runner.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { isPlanRefusal } from "../billing/PlanNotices.js";
import type {
  AccountSetting,
  SettingGroupDescriptor,
  SettingValidationSource,
  ShopSettingRow,
} from "./rules-types.js";
import {
  PENDING_REFRESH_INTERVAL_MS,
  buildShopRows,
  isKnownSettingError,
  sameAsAccountRows,
  settingErrorKey,
  tallyRows,
  type SourceTally,
} from "./rules-utils.js";
import { useAiRunner, type AiRunnerState } from "./useAiRunner.js";

/** What an operation tells the seller once it is done. Translation key plus the count it states. */
export interface SettingNotice {
  key: string;
  count?: number;
}

/** Where the account stands for one group, read from the entity store. */
export interface SettingGroupData<TValue> {
  /** The account setting; null only when the backend sent no value for the group, a load failure. */
  account: AccountSetting<TValue> | null;
  rows: ShopSettingRow<TValue>[];
  tally: SourceTally;
}

export interface SettingGroupState<TValue> extends SettingGroupData<TValue> {
  /** An operation is running; every control that starts another one waits. */
  busy: boolean;
  /** Translation key of the last failed operation. */
  errorKey: string | null;
  /** The last operation the plan refused (ADR-136 §4), shown as the plan notice rather than `errorKey`. */
  planRefusal: unknown;
  notice: SettingNotice | null;
  /**
   * Set by a saved account setting that leaves own-setting shops holding the same value, until the
   * seller dismisses it or starts another operation. The count is read from the rows, not kept here.
   */
  sameReminder: boolean;
  dismissSameReminder: () => void;
  clearMessages: () => void;
  /** Read the defaults and the shops again, after a load that came back without this group. */
  reload: () => Promise<void>;
  saveAccountSetting: (value: TValue) => Promise<boolean>;
  alignShops: () => Promise<boolean>;
  followShops: (shopIds: readonly string[]) => Promise<boolean>;
  setShopSource: (
    shopId: string,
    mode: GQL.ShopSettingSourceMode,
    addition: string,
  ) => Promise<boolean>;
  /**
   * Save one shop's own value: put the shop in OWN when it is not (`makeOwn`) and write the value
   * when it changed (`valueChanged`). For a group with `toShopServicesInput`.
   */
  saveShopOwn: (shopId: string, value: TValue, makeOwn: boolean, valueChanged: boolean) => Promise<boolean>;
  /** The runner step of an AI switch group; `applies` is false for every other group. */
  runner: AiRunnerState;
}

/**
 * What the store holds for one setting group, as plain data. Reads the entity store while
 * rendering, so it must run inside an `observer` component. Shared by the group list and the
 * section, so both show the same numbers.
 */
export function useSettingGroupData<TValue>(
  descriptor: SettingGroupDescriptor<TValue>,
): SettingGroupData<TValue> {
  const entityStore = useEntityStore();
  const account = descriptor.readAccountSetting(entityStore.shopSettingDefaults);
  const rows = buildShopRows(entityStore.shops, descriptor);
  return { account, rows, tally: tallyRows(rows, account?.revision ?? null) };
}

/**
 * What the group's validation may ask about other groups (`validationReads`), read from the store
 * while rendering and kept as plain facts: which groups are blank for the account setting, and for
 * which shops. Must run inside an `observer` component, so a change of those groups re-renders it.
 */
export function useSettingValidationSource<TValue>(
  descriptor: SettingGroupDescriptor<TValue>,
): SettingValidationSource {
  const entityStore = useEntityStore();
  const reads = descriptor.validationReads ?? [];
  const accountBlank = new Set(
    reads.filter((read) => read.isAccountBlank(entityStore.shopSettingDefaults)).map((read) => read.group),
  );
  const blankShops = new Map(
    reads.map((read) => [
      read.group,
      new Set(entityStore.shops.filter((shop) => read.isShopBlank(shop)).map((shop) => shop.id)),
    ]),
  );
  const declared = new Set(reads.map((read) => read.group));
  const assertDeclared = (group: GQL.ShopSettingGroup) => {
    if (!declared.has(group)) {
      throw new Error(`Setting group ${descriptor.id} validates against ${group} without listing it in validationReads`);
    }
  };
  return {
    forAccount: () => ({
      isAnyBlank: (group) => {
        assertDeclared(group);
        return accountBlank.has(group);
      },
    }),
    forShops: (shopIds) => ({
      isAnyBlank: (group) => {
        assertDeclared(group);
        const blank = blankShops.get(group);
        return shopIds.some((id) => blank?.has(id));
      },
    }),
  };
}

/** Re-read the defaults and the shops; the shops carry where each one stands. */
export function useRefreshRules() {
  const entityStore = useEntityStore();
  return useCallback(
    () => Promise.all([entityStore.fetchShopSettingDefaults(), entityStore.fetchShops()]).then(() => {}),
    [entityStore],
  );
}

export type LoadState = "loading" | "ready" | "error";

/** The page's first load of the defaults and the shops, with a retry. */
export function useRulesLoad(): { loadState: LoadState; reload: () => Promise<void> } {
  const refresh = useRefreshRules();
  const [loadState, setLoadState] = useState<LoadState>("loading");

  const reload = useCallback(async () => {
    setLoadState("loading");
    try {
      await refresh();
      setLoadState("ready");
    } catch (error) {
      // The page's boundary for the first load: show the failure and offer a retry.
      console.error("[shop-settings] load failed", error);
      setLoadState("error");
    }
  }, [refresh]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { loadState, reload };
}

/**
 * Operations of one setting group, and the refresh that follows a background update. Must run
 * inside an `observer` component. It keeps only primitives and plain rows; the shops are read
 * again from the store whenever they are needed, so no store node outlives a refresh.
 */
export function useSettingGroup<TValue>(
  descriptor: SettingGroupDescriptor<TValue>,
): SettingGroupState<TValue> {
  const entityStore = useEntityStore();
  const [busy, setBusy] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [planRefusal, setPlanRefusal] = useState<unknown>(null);
  const [notice, setNotice] = useState<SettingNotice | null>(null);
  const [sameReminder, setSameReminder] = useState(false);
  const refreshing = useRef(false);

  const { account, rows, tally } = useSettingGroupData(descriptor);
  const hasPending = tally.pending > 0;
  const refresh = useRefreshRules();
  const runner = useAiRunner(descriptor);
  const { runForShops } = runner;

  /**
   * After a change that can leave shops with their AI on and nothing to run it (the account setting
   * saved on, align, follow): start a runner for the shops that follow the account setting,
   * while it is on. A shop that keeps its own value is left alone: its seller may have taken the
   * runner away on purpose, and the standing note offers to start it. Failures are shown by the
   * runner's own report, not as a failure of the operation.
   */
  const startRunnersWhileAccountOn = useCallback(async () => {
    const aiService = descriptor.aiService;
    if (!aiService) return;
    const current = descriptor.readAccountSetting(entityStore.shopSettingDefaults);
    if (!current || !aiService.isOn(current.value)) return;
    const following = new Set(
      entityStore.shops
        .filter((shop) => shop.settingSource(descriptor.group).mode === GQL.ShopSettingSourceMode.Inherit)
        .map((shop) => shop.id),
    );
    await runForShops(
      shopIdsWithAiButNoRunner(entityStore.shops, aiService.service).filter((id) => following.has(id)),
    );
  }, [descriptor, entityStore, runForShops]);

  // Following shops take a changed default in the background. Re-read until none is waiting;
  // the timer holds the store and a flag, never a node.
  useEffect(() => {
    if (!hasPending) return;
    const timer = setInterval(() => {
      if (refreshing.current) return;
      refreshing.current = true;
      refresh()
        .catch((error) => console.error("[shop-settings] refresh failed, will retry", error))
        .finally(() => {
          refreshing.current = false;
        });
    }, PENDING_REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [hasPending, refresh]);

  /** Shop-following counts read from the store as it is now, for use after an await. */
  const currentTally = useCallback(() => {
    const current = descriptor.readAccountSetting(entityStore.shopSettingDefaults);
    return tallyRows(buildShopRows(entityStore.shops, descriptor), current?.revision ?? null);
  }, [descriptor, entityStore]);

  /**
   * Run one operation. This is the page's boundary for operations: a refusal or failure becomes a
   * translated message here, and an unclassified failure is also logged.
   */
  const run = useCallback(
    async (operation: () => Promise<SettingNotice | null>): Promise<boolean> => {
      setBusy(true);
      setErrorKey(null);
      setPlanRefusal(null);
      setNotice(null);
      setSameReminder(false);
      try {
        setNotice(await operation());
        return true;
      } catch (error) {
        if (isPlanRefusal(error)) {
          setPlanRefusal(error);
          return false;
        }
        if (!isKnownSettingError(error)) console.error("[shop-settings] operation failed", error);
        setErrorKey(settingErrorKey(error));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  const saveAccountSetting = useCallback(
    (value: TValue) =>
      run(async () => {
        await entityStore.setShopSettingDefault(descriptor.toDefaultInput(value));
        await refresh();
        await startRunnersWhileAccountOn();
        // Own settings do not move with the account setting; tell the seller when one now matches it.
        const saved = descriptor.readAccountSetting(entityStore.shopSettingDefaults);
        setSameReminder(
          saved !== null &&
            sameAsAccountRows(buildShopRows(entityStore.shops, descriptor), saved.value, descriptor.equal).length > 0,
        );
        return { key: "shopSettings.notice.saved" };
      }),
    [descriptor, entityStore, refresh, run, startRunnersWhileAccountOn],
  );

  const alignShops = useCallback(
    () =>
      run(async () => {
        const before = currentTally().following;
        await entityStore.alignShopSettingSources(descriptor.group);
        await refresh();
        await startRunnersWhileAccountOn();
        const switched = currentTally().following - before;
        return switched > 0
          ? { key: "shopSettings.notice.aligned", count: switched }
          : { key: "shopSettings.notice.alignedNone" };
      }),
    [currentTally, descriptor, entityStore, refresh, run, startRunnersWhileAccountOn],
  );

  const followShops = useCallback(
    (shopIds: readonly string[]) =>
      run(async () => {
        await entityStore.followShopSettingDefault(descriptor.group, shopIds);
        await refresh();
        await startRunnersWhileAccountOn();
        return { key: "shopSettings.notice.followed", count: shopIds.length };
      }),
    [descriptor, entityStore, refresh, run, startRunnersWhileAccountOn],
  );

  const setShopSource = useCallback(
    (shopId: string, mode: GQL.ShopSettingSourceMode, addition: string) =>
      run(async () => {
        await entityStore.setShopSettingSource({
          shopId,
          group: descriptor.group,
          mode,
          addition: mode === GQL.ShopSettingSourceMode.Append ? addition : null,
        });
        // A shop that now follows an account setting that is on may have its AI on with no runner.
        if (mode === GQL.ShopSettingSourceMode.Inherit) await startRunnersWhileAccountOn();
        return null;
      }),
    [descriptor, entityStore, run, startRunnersWhileAccountOn],
  );

  const saveShopOwn = useCallback(
    (shopId: string, value: TValue, makeOwn: boolean, valueChanged: boolean) =>
      run(async () => {
        const toServices = descriptor.toShopServicesInput;
        if (valueChanged && !toServices) {
          throw new Error(`Setting group ${descriptor.id} cannot write a shop's own value`);
        }
        await entityStore.saveShopSettingOwn({
          shopId,
          group: descriptor.group,
          makeOwn,
          services: valueChanged && toServices ? toServices(value) : null,
        });
        // A shop saved with its AI on needs something to run it.
        const aiService = descriptor.aiService;
        if (aiService?.isOn(value) && shopIdsWithAiButNoRunner(entityStore.shops, aiService.service).includes(shopId)) {
          await runForShops([shopId]);
        }
        return null;
      }),
    [descriptor, entityStore, run, runForShops],
  );

  const clearMessages = useCallback(() => {
    setErrorKey(null);
    setPlanRefusal(null);
    setNotice(null);
    setSameReminder(false);
  }, []);

  const dismissSameReminder = useCallback(() => setSameReminder(false), []);

  return {
    account,
    rows,
    tally,
    busy,
    errorKey,
    planRefusal,
    notice,
    sameReminder,
    dismissSameReminder,
    clearMessages,
    reload: refresh,
    saveAccountSetting,
    alignShops,
    followShops,
    setShopSource,
    saveShopOwn,
    runner,
  };
}
