import { useCallback, useEffect, useRef, useState } from "react";
import { GQL } from "@rivonclaw/core";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import type { AccountSetting, SettingGroupDescriptor, ShopSettingRow } from "./rules-types.js";
import {
  PENDING_REFRESH_INTERVAL_MS,
  buildShopRows,
  isKnownSettingError,
  settingErrorKey,
  tallyRows,
  type SourceTally,
} from "./rules-utils.js";

/** What an operation tells the seller once it is done. Translation key plus the count it states. */
export interface SettingNotice {
  key: string;
  count?: number;
}

/** Where the account stands for one group, read from the entity store. */
export interface SettingGroupData<TValue> {
  account: AccountSetting<TValue> | null;
  rows: ShopSettingRow<TValue>[];
  tally: SourceTally;
}

export interface SettingGroupState<TValue> extends SettingGroupData<TValue> {
  /** An operation is running; every control that starts another one waits. */
  busy: boolean;
  /** Translation key of the last failed operation. */
  errorKey: string | null;
  notice: SettingNotice | null;
  clearMessages: () => void;
  saveAccountSetting: (value: TValue) => Promise<boolean>;
  adoptShop: (shopId: string) => Promise<boolean>;
  alignShops: () => Promise<boolean>;
  followShops: (shopIds: readonly string[]) => Promise<boolean>;
  clearAccountSetting: () => Promise<boolean>;
  setShopSource: (
    shopId: string,
    mode: GQL.ShopSettingSourceMode,
    addition: string,
  ) => Promise<boolean>;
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

/** Re-read the defaults and the shops; the shops carry where each one stands. */
function useRefreshRules() {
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
  const [notice, setNotice] = useState<SettingNotice | null>(null);
  const refreshing = useRef(false);

  const { account, rows, tally } = useSettingGroupData(descriptor);
  const hasPending = tally.pending > 0;
  const refresh = useRefreshRules();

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
      setNotice(null);
      try {
        setNotice(await operation());
        return true;
      } catch (error) {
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
        return { key: "shopSettings.notice.saved" };
      }),
    [descriptor, entityStore, refresh, run],
  );

  const adoptShop = useCallback(
    (shopId: string) =>
      run(async () => {
        await entityStore.adoptShopSettingDefault(descriptor.group, shopId);
        await refresh();
        return { key: "shopSettings.notice.adopted", count: currentTally().following };
      }),
    [currentTally, descriptor, entityStore, refresh, run],
  );

  const alignShops = useCallback(
    () =>
      run(async () => {
        const before = currentTally().following;
        await entityStore.alignShopSettingSources(descriptor.group);
        await refresh();
        const switched = currentTally().following - before;
        return switched > 0
          ? { key: "shopSettings.notice.aligned", count: switched }
          : { key: "shopSettings.notice.alignedNone" };
      }),
    [currentTally, descriptor, entityStore, refresh, run],
  );

  const followShops = useCallback(
    (shopIds: readonly string[]) =>
      run(async () => {
        await entityStore.followShopSettingDefault(descriptor.group, shopIds);
        await refresh();
        return { key: "shopSettings.notice.followed", count: shopIds.length };
      }),
    [descriptor, entityStore, refresh, run],
  );

  const clearAccountSetting = useCallback(
    () =>
      run(async () => {
        await entityStore.clearShopSettingDefault(descriptor.group);
        await refresh();
        return { key: "shopSettings.notice.cleared" };
      }),
    [descriptor, entityStore, refresh, run],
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
        return null;
      }),
    [descriptor, entityStore, run],
  );

  const clearMessages = useCallback(() => {
    setErrorKey(null);
    setNotice(null);
  }, []);

  return {
    account,
    rows,
    tally,
    busy,
    errorKey,
    notice,
    clearMessages,
    saveAccountSetting,
    adoptShop,
    alignShops,
    followShops,
    clearAccountSetting,
    setShopSource,
  };
}
