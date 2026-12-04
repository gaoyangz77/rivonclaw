import type { ComponentType } from "react";
import type { SettingGroupDescriptor } from "./rules-types.js";
import { PerShopEntryListItem } from "./PerShopEntryListItem.js";
import { SettingGroupListItem } from "./SettingGroupListItem.js";
import { SettingGroupSection } from "./SettingGroupSection.js";

/**
 * An entry of a rules page: its row in the list and its section. By default an entry is an account
 * setting with exception shops (ADR-139); a `perShop` entry is a setting that only exists per shop
 * and is listed below the groups.
 */
export interface SettingGroupRegistration {
  /** Identity in the list: the `ShopSettingGroup` of a group, or the id of a per-shop entry. */
  group: string;
  /** A setting that exists only per shop: no account setting, no `ShopSettingGroup`. */
  perShop?: boolean;
  ListItem: ComponentType<{ selected: boolean; onSelect: () => void }>;
  Section: ComponentType;
}

/**
 * Bind a descriptor to the shared list row and section. The returned components are created
 * once, at module load, so React keeps one identity for them across renders.
 */
export function registerSettingGroup<TValue>(
  descriptor: SettingGroupDescriptor<TValue>,
): SettingGroupRegistration {
  return {
    group: descriptor.group,
    ListItem: function RegisteredSettingGroupListItem(props) {
      return <SettingGroupListItem descriptor={descriptor} {...props} />;
    },
    Section: function RegisteredSettingGroup() {
      return <SettingGroupSection descriptor={descriptor} />;
    },
  };
}

/**
 * Register a per-shop entry (no account setting, no `ShopSettingGroup`): its row says only that it
 * is set shop by shop, and its section is the one given. Translations live under
 * `shopSettings.perShop.<id>`.
 */
export function registerPerShopEntry(id: string, Section: ComponentType): SettingGroupRegistration {
  return {
    group: id,
    perShop: true,
    ListItem: function RegisteredPerShopListItem(props) {
      return <PerShopEntryListItem id={id} {...props} />;
    },
    Section,
  };
}
