import { GQL } from "@rivonclaw/core";
import type { TFunction } from "i18next";
import i18n from "../../i18n/index.js";
import { graphQLErrorCode } from "../../lib/graphql-error-code.js";
import { shopDisplayLabel, shopSelectSearchTerms } from "../../lib/shop-display.js";
import type {
  AccountSetting,
  SaveConfirmation,
  SettingBlankness,
  SettingGroupDescriptor,
  Shop,
  ShopSettingRow,
} from "./rules-types.js";

export const EXCEPTION_PAGE_SIZE = 20;
/** How often the page re-reads the shops while some of them are still being updated. */
export const PENDING_REFRESH_INTERVAL_MS = 5000;

const { Own, Inherit, Append } = GQL.ShopSettingSourceMode;

/** Read the shops of the account as plain rows. Call it during render or right before a synchronous use. */
export function buildShopRows<TValue>(
  shops: readonly Shop[],
  descriptor: SettingGroupDescriptor<TValue>,
): ShopSettingRow<TValue>[] {
  return shops.map((shop) => {
    const source = shop.settingSource(descriptor.group);
    const label = shopDisplayLabel(shop, shop.id);
    return {
      id: shop.id,
      label: label.text,
      labelSensitive: label.sensitive,
      market: shop.region ?? "",
      searchText: shopSelectSearchTerms(shop, shop.id).join("\n").toLowerCase(),
      mode: source.mode,
      addition: source.addition ?? "",
      appliedRevision: source.appliedRevision,
      failedAt: source.failedAt ?? null,
      failureCode: source.failureCode ?? null,
      value: descriptor.readShopValue(shop),
      platformText: descriptor.readPlatformText?.(shop) ?? "",
    };
  });
}

/**
 * A group as another group's validation sees it: blank or not, for the account setting and for a
 * shop's effective value (whichever mode the shop is in).
 */
export function blankness<TValue>(descriptor: SettingGroupDescriptor<TValue>): SettingBlankness {
  return {
    group: descriptor.group,
    isAccountBlank: (defaults) => {
      const account = descriptor.readAccountSetting(defaults);
      return account === null || descriptor.isEmptyValue(account.value);
    },
    isShopBlank: (shop) => descriptor.isEmptyValue(descriptor.readShopValue(shop)),
  };
}

/** A shop that takes its value from the account setting (alone or with an addition). */
function followsAccountSetting(row: ShopSettingRow<unknown>): boolean {
  return row.mode === Inherit || row.mode === Append;
}

/** The account setting changed and this shop has not taken it yet, and has not failed to. */
export function isPending(row: ShopSettingRow<unknown>, accountRevision: number | null): boolean {
  return (
    accountRevision !== null &&
    followsAccountSetting(row) &&
    !row.failedAt &&
    row.appliedRevision !== accountRevision
  );
}

export function isFailed(row: ShopSettingRow<unknown>): boolean {
  return followsAccountSetting(row) && !!row.failedAt;
}

export interface SourceTally {
  /** Shops in INHERIT. */
  following: number;
  /** Shops in OWN or APPEND: the ones the exception list shows. */
  exceptions: number;
  pending: number;
  failed: number;
  /** Failed shops by reason; a failure that names no reason counts as APPLY_FAILED. */
  failedByCode: Array<{ code: GQL.ShopSettingApplyFailureCode; count: number }>;
}

export function tallyRows(
  rows: readonly ShopSettingRow<unknown>[],
  accountRevision: number | null,
): SourceTally {
  let following = 0;
  let exceptions = 0;
  let pending = 0;
  let failed = 0;
  const byCode = new Map<GQL.ShopSettingApplyFailureCode, number>();
  for (const row of rows) {
    if (row.mode === Inherit) following += 1;
    else exceptions += 1;
    if (isPending(row, accountRevision)) pending += 1;
    if (isFailed(row)) {
      failed += 1;
      const code = row.failureCode ?? GQL.ShopSettingApplyFailureCode.ApplyFailed;
      byCode.set(code, (byCode.get(code) ?? 0) + 1);
    }
  }
  return {
    following,
    exceptions,
    pending,
    failed,
    failedByCode: [...byCode].map(([code, count]) => ({ code, count })),
  };
}

/**
 * Where the shops stand for a bundle of groups shown as one list item: a shop follows only when it
 * follows the account setting of every group in the bundle, and is an exception when it has its own
 * value (or an addition) in any of them. `rowsByGroup` holds one row list per group, each over all
 * shops in the same order.
 */
export function tallyBundleRows(
  rowsByGroup: readonly (readonly ShopSettingRow<unknown>[])[],
): Pick<SourceTally, "following" | "exceptions"> {
  const shopCount = rowsByGroup[0]?.length ?? 0;
  let exceptions = 0;
  for (let index = 0; index < shopCount; index += 1) {
    if (rowsByGroup.some((rows) => rows[index].mode !== Inherit)) exceptions += 1;
  }
  return { following: shopCount - exceptions, exceptions };
}

/** The shops that do not simply follow the account setting: OWN and APPEND. */
export function exceptionRows<TValue>(rows: readonly ShopSettingRow<TValue>[]): ShopSettingRow<TValue>[] {
  return rows.filter((row) => row.mode === Own || row.mode === Append);
}

/**
 * The shops with a setting of their own whose value happens to equal the account setting. They
 * are exceptions by the seller's decision, not by difference, so nothing here changes them: the
 * page only shows the coincidence and lets the seller turn it into "follow". APPEND shops are
 * never listed. Uses the group's own `equal`, the comparison the page uses for "unchanged".
 */
export function sameAsAccountRows<TValue>(
  rows: readonly ShopSettingRow<TValue>[],
  accountValue: TValue,
  equal: (a: TValue, b: TValue) => boolean = Object.is,
): ShopSettingRow<TValue>[] {
  return rows.filter((row) => row.mode === Own && equal(row.value, accountValue));
}

export function filterRows<TValue>(
  rows: readonly ShopSettingRow<TValue>[],
  query: string,
): ShopSettingRow<TValue>[] {
  const needle = query.trim().toLowerCase();
  return needle ? rows.filter((row) => row.searchText.includes(needle)) : [...rows];
}

export interface PageSlice<T> {
  items: T[];
  /** The page actually shown: the requested one, held inside the range. */
  page: number;
  pageCount: number;
  /** 1-based first and last item shown; both 0 for an empty list. */
  from: number;
  to: number;
  total: number;
}

export function pageOf<T>(items: readonly T[], requestedPage: number, pageSize: number): PageSlice<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(Math.max(0, requestedPage), pageCount - 1);
  const start = page * pageSize;
  const slice = items.slice(start, start + pageSize);
  return {
    items: slice,
    page,
    pageCount,
    from: slice.length === 0 ? 0 : start + 1,
    to: start + slice.length,
    total: items.length,
  };
}

/** One labelled part of what the AI receives. */
export interface PreviewSection {
  kind: "platform" | "account" | "addition" | "own";
  text: string;
}

/**
 * What the AI sees for a shop in a given mode, in the order it is assembled. In OWN mode the
 * account setting does not apply, so its part is empty and the shop's own value follows.
 */
export function previewSections<TValue>(
  descriptor: SettingGroupDescriptor<TValue>,
  mode: GQL.ShopSettingSourceMode,
  accountValue: TValue,
  row: Pick<ShopSettingRow<TValue>, "value" | "platformText">,
  addition: string,
  t: TFunction = i18n.t.bind(i18n),
): PreviewSection[] {
  // Only a group with platform-maintained text has a platform part to show.
  const platform: PreviewSection[] = descriptor.readPlatformText
    ? [{ kind: "platform", text: row.platformText }]
    : [];
  if (mode === Own) {
    return [
      ...platform,
      { kind: "account", text: "" },
      { kind: "own", text: descriptor.describeValue(row.value, t) },
    ];
  }
  const sections: PreviewSection[] = [
    ...platform,
    { kind: "account", text: descriptor.describeValue(accountValue, t) },
  ];
  // A group that cannot be added to has no addition part.
  if (descriptor.modes.includes(Append)) {
    sections.push({ kind: "addition", text: mode === Append ? addition : "" });
  }
  return sections;
}

const SETTING_ERROR_CODES: readonly string[] = [
  "AFFILIATE_PROTECTED_LIST_CONFIRMATION_REQUIRED",
  "SHOP_SETTING_VALUE_INVALID",
  "SHOP_SETTING_APPEND_NOT_SUPPORTED",
  "SHOP_SETTING_SHOP_NOT_FOUND",
];

/** Translation key for a failed setting operation; the raw code never reaches the screen. */
export function settingErrorKey(error: unknown): string {
  const code = graphQLErrorCode(error);
  return code && SETTING_ERROR_CODES.includes(code)
    ? `shopSettings.errors.${code}`
    : "shopSettings.errors.generic";
}

export function isKnownSettingError(error: unknown): boolean {
  const code = graphQLErrorCode(error);
  return !!code && SETTING_ERROR_CODES.includes(code);
}

/**
 * Where the account stands for an on/off group, as its row in the group list says it: the account's
 * switch, and how many exception shops hold the other state. For a group whose value is a switch.
 */
export function describeSwitchAccountState<TValue>(
  isOn: (value: TValue) => boolean,
  account: AccountSetting<TValue>,
  rows: readonly ShopSettingRow<TValue>[],
  t: TFunction,
): string {
  const accountOn = isOn(account.value);
  const opposite = exceptionRows(rows).filter((row) => isOn(row.value) !== accountOn).length;
  const state = accountOn ? "listOn" : "listOff";
  return t(`shopSettings.aiSwitch.${state}${opposite > 0 ? "WithExceptions" : ""}`, { count: opposite });
}

/**
 * The value a bulk edit of several shops starts from: what the shops hold when they all hold the
 * same, otherwise the account setting's value.
 */
export function bulkStartValue<TValue>(
  descriptor: SettingGroupDescriptor<TValue>,
  rows: readonly ShopSettingRow<TValue>[],
  accountValue: TValue,
): TValue {
  const same = descriptor.equal ?? Object.is;
  const [first, ...rest] = rows;
  return first && rest.every((row) => same(row.value, first.value)) ? first.value : accountValue;
}

/** For a group without a save confirmation: nothing needs the question. */
const never = () => false;

/**
 * The test of whether a save needs the group's question, for the component that is about to save.
 * It is the group's own hook (it may read the store), or "never" for a group without a question.
 */
export function useSaveConfirmationTest<TValue>(
  saveConfirmation: SaveConfirmation<TValue> | undefined,
): (value: TValue, saved: TValue | null) => boolean {
  const useIsRequired = saveConfirmation?.useIsRequired ?? useNever;
  return useIsRequired();
}

function useNever() {
  return never;
}
