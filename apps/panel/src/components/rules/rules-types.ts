import type { ComponentType } from "react";
import type { GQL } from "@rivonclaw/core";
import type { Instance } from "mobx-state-tree";
import type { ShopSettingDefaults } from "@rivonclaw/core/models";
import type { ShopModel } from "../../store/models/index.js";

/** A shop of the Panel store, with its setting sources. */
export type Shop = Instance<typeof ShopModel>;

/** What an editor of one setting group receives: a draft of the value and a way to change it. */
export interface SettingEditorProps<TValue> {
  value: TValue;
  onChange: (value: TValue) => void;
  disabled: boolean;
}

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
  /** Value of an editor with nothing written yet. */
  emptyValue: TValue;
  Editor: ComponentType<SettingEditorProps<TValue>>;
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
  isEmptyValue: (value: TValue) => boolean;
  /** Plain text of a value, for lists and previews. */
  describeValue: (value: TValue) => string;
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
