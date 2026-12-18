import type { ComponentType } from "react";
import type { TFunction } from "i18next";
import type { GQL } from "@rivonclaw/core";
import type { Instance } from "mobx-state-tree";
import type { ShopSettingDefaults } from "@rivonclaw/core/models";
import type { ShopAiService } from "../../lib/shop-ai-runner.js";
import type { ShopModel } from "../../store/models/index.js";

/** A shop of the Panel store, with its setting sources. */
export type Shop = Instance<typeof ShopModel>;

/** What an editor of one setting group receives: a draft of the value and a way to change it. */
export interface SettingEditorProps<TValue> {
  value: TValue;
  onChange: (value: TValue) => void;
  disabled: boolean;
  /**
   * Whose value is edited: the account setting (default), one shop's own, or the same own value
   * of several shops at once. For an editor whose accessible name differs between them; only
   * `"shop"` names a single shop.
   */
  scope?: "account" | "shop" | "shops";
}

/** What the dialog of a save confirmation receives. */
export interface SaveConfirmationProps<TValue> {
  /**
   * Whose setting is saved: the account's (for the shops that follow it), one shop's own, or the
   * same own value of several shops. Only `"shop"` is worded for a single shop.
   */
  scope: "account" | "shop" | "shops";
  /**
   * How many shops the save reaches now: the shops following the account setting, the chosen shops,
   * or 1 for one shop. A question may say "these 12 stores" with it.
   */
  shopCount: number;
  /** The value about to be saved. */
  value: TValue;
  /** What is saved now (null when nothing is), for a question about what the save changes. */
  saved: TValue | null;
  /** Go on and save. The dialog may amend the value first (an extra choice the seller made in it). */
  onConfirm: (value: TValue) => void;
  onCancel: () => void;
}

/**
 * A question the seller must answer before a value of this group is saved, for a save that has
 * consequences beyond the setting itself (turning an AI off).
 */
export interface SaveConfirmation<TValue> {
  /**
   * Gives the test of whether saving `value` over what is saved now (`saved`, null when nothing is)
   * needs the question. A hook, so a group may read what else it depends on (a confirmation the
   * account made once) from the store; the test it returns closes over plain values only. The same
   * test serves the account setting, one shop's own value and several shops at once.
   */
  useIsRequired: () => (value: TValue, saved: TValue | null) => boolean;
  Dialog: ComponentType<SaveConfirmationProps<TValue>>;
}

/**
 * What a draft of one group may need to know about another group, where the draft would take
 * effect. Plain facts only; never a store node.
 */
export interface SettingValidationContext {
  /**
   * Whether `group` (one the validating group lists in `validationReads`) has nothing written in
   * any place the draft would take effect: the account setting for an account save, each chosen
   * shop (its effective value) for a shop save.
   */
  isAnyBlank: (group: GQL.ShopSettingGroup) => boolean;
}

/**
 * Where a draft is about to be saved, as a validation context: for the account setting, or for
 * one or several shops. Built by the section from the store, so the editors and dialogs stay
 * free of it.
 */
export interface SettingValidationSource {
  forAccount: () => SettingValidationContext;
  forShops: (shopIds: readonly string[]) => SettingValidationContext;
}

/** A group seen only as "has the seller written anything here", for another group's validation. */
export interface SettingBlankness {
  group: GQL.ShopSettingGroup;
  isAccountBlank: (defaults: ShopSettingDefaults | null) => boolean;
  isShopBlank: (shop: Shop) => boolean;
}

/** A shop as a read-only result is shown for it: plain values, never a store node. */
export interface OutcomeShop {
  id: string;
  label: string;
  labelSensitive: boolean;
}

/**
 * Whose result a group's `Outcome` shows: for the account setting, the shops that follow it (the
 * result is read per shop); in a shop's own dialog, that shop.
 */
export type SettingOutcomeScope =
  | { kind: "account"; shops: readonly OutcomeShop[] }
  | { kind: "shop"; shop: OutcomeShop };

/** The account's default of one group, as plain values (never a store node). */
export interface AccountSetting<TValue> {
  revision: number;
  updatedAt: string;
  value: TValue;
}

/**
 * Everything the account-default-plus-exceptions section needs to know about one setting group
 * (ADR-139). The section itself is the same for every group; a group joins the page by
 * registering one descriptor in `setting-groups.tsx`, together with its editor, its
 * translations under `shopSettings.groups.<id>` and its field in the defaults query.
 */
export interface SettingGroupDescriptor<TValue> {
  group: GQL.ShopSettingGroup;
  /** Stem of the group's translations: `shopSettings.groups.<id>.*`. */
  id: string;
  /** The modes a shop may choose. OWN and INHERIT always; APPEND only for prompt groups. */
  modes: readonly GQL.ShopSettingSourceMode[];
  /** The value that says nothing yet (no text, nothing switched on). */
  emptyValue: TValue;
  Editor: ComponentType<SettingEditorProps<TValue>>;
  /** An explanatory note shown directly above the editor wherever the group's value is edited; absent when the group has none. */
  Note?: ComponentType;
  /**
   * What the system made of the saved value, read-only, shown below the editor of the account
   * setting and of one shop's own value (not of several shops at once). Absent when the group has none.
   */
  Outcome?: ComponentType<{ scope: SettingOutcomeScope }>;
  /** A generator that fills the editor (the rule template builder); absent when the group has none. */
  TemplateBuilder?: ComponentType<{ onApply: (value: TValue) => void }>;
  /** The account default, or null when the group has none. */
  readAccountSetting: (defaults: ShopSettingDefaults | null) => AccountSetting<TValue> | null;
  /** The value a shop holds now: its effective value, whichever mode it is in. */
  readShopValue: (shop: Shop) => TValue;
  /** The platform-maintained text every seller's AI gets in front of this group's value; "" when there is none. */
  readPlatformText?: (shop: Shop) => string;
  /** The mutation input that sets the account default to this value. */
  toDefaultInput: (value: TValue) => GQL.SetShopSettingDefaultInput;
  /**
   * The services part of the shop update that writes this value as one shop's own (ADR-141). A group
   * that has it lets the shop's exception dialog edit the value itself, with the group's `Editor`;
   * `validate`, `equal` and `saveConfirmation` apply to that save as they do to the account setting.
   * Absent: the dialog can only choose where the shop gets the value from.
   */
  toShopServicesInput?: (value: TValue) => GQL.ShopServiceConfigInput;
  /**
   * Marks the group as an AI switch and says how to read it: which service the AI belongs to, and
   * whether a value of the group is "on". A shop whose AI is on needs something that runs it; the
   * shell offers to start one for the shops that have none.
   */
  aiService?: { service: ShopAiService; isOn: (value: TValue) => boolean };
  /** True for a value that says nothing yet (no text, no route). Such a value is never offered as an account setting. */
  isEmptyValue: (value: TValue) => boolean;
  /**
   * Why a draft cannot be saved, as a message for the seller, or null when it can. For a group
   * whose editor can hold a value that is not valid yet (a route without a recipient, a number out
   * of range), or whose value only makes sense next to another group (`context`, which answers
   * only for the groups listed in `validationReads`). Separate from `isEmptyValue`: an empty
   * draft has nothing to say, an invalid one explains itself. The message is shown beside Save,
   * for the account setting, one shop's own value and several shops at once.
   */
  validate?: (value: TValue, t: TFunction, context: SettingValidationContext) => string | null;
  /** The other groups `validate` asks about through its context (see `blankness`). */
  validationReads?: readonly SettingBlankness[];
  /** Whether two values are the same setting, for "unchanged" and "identical" checks. Default `Object.is`. */
  equal?: (a: TValue, b: TValue) => boolean;
  /**
   * Asked before the account setting is saved, when `isRequired` says the value needs it. Absent
   * for a group whose saves need no question.
   */
  saveConfirmation?: SaveConfirmation<TValue>;
  /**
   * Where the account stands, as the group's row in the list says it. Absent: the generic
   * "following / exceptions" counts. `rows` are all shops; a group may count the ones that differ.
   */
  describeAccountState?: (
    account: AccountSetting<TValue>,
    rows: readonly ShopSettingRow<TValue>[],
    t: TFunction,
  ) => string;
  /** Plain text of a value, for lists and previews. `t` is the page's translator, for descriptions that need text. */
  describeValue: (value: TValue, t: TFunction) => string;
}

/** One shop's source of one group, with the plain facts the page renders. Primitives only. */
export interface ShopSettingRow<TValue> {
  id: string;
  label: string;
  labelSensitive: boolean;
  /** The shop's market (region code); "" when unknown. */
  market: string;
  /** Lower-cased names and ids the search box matches against. */
  searchText: string;
  mode: GQL.ShopSettingSourceMode;
  addition: string;
  appliedRevision: number;
  failedAt: string | null;
  failureCode: GQL.ShopSettingApplyFailureCode | null;
  /** What the shop holds now. */
  value: TValue;
  /** The platform-maintained text in front of it. */
  platformText: string;
}
