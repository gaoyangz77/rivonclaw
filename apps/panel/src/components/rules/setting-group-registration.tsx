import type { ComponentType } from "react";
import { TkFormStack } from "../design-system/index.js";
import type { SettingGroupDescriptor } from "./rules-types.js";
import { AccountOnlyEntryListItem } from "./AccountOnlyEntryListItem.js";
import { PerShopEntryListItem } from "./PerShopEntryListItem.js";
import { SettingGroupBundleListItem } from "./SettingGroupBundleListItem.js";
import { SettingGroupListItem } from "./SettingGroupListItem.js";
import { SettingGroupSection } from "./SettingGroupSection.js";

/**
 * An entry of a rules page: its row in the list and its section. By default an entry is an account
 * setting with exception shops (ADR-139). An `accountOnly` entry holds the same for every shop and
 * has no exceptions; a `perShop` entry is a setting that only exists per shop. Both are listed below
 * the groups, each under its own label.
 */
export interface SettingGroupRegistration {
  /** Identity in the list: the `ShopSettingGroup` of a group, or the id of an account-only or per-shop entry. */
  group: string;
  /** A setting that holds for the whole account and that no shop can except: no `ShopSettingGroup`. */
  accountOnly?: boolean;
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
 * Bind several descriptors to ONE list item: the row shows the bundle's title and the union of where
 * the shops stand (a shop follows only when it follows every group), and the section stacks each
 * group's own section in the order given, so every group keeps its account setting and exceptions.
 * `id` is the identity in the list; the title is `shopSettings.bundles.<id>.title`.
 */
export function registerSettingGroupBundle(
  id: string,
  descriptors: readonly SettingGroupDescriptor<any>[],
): SettingGroupRegistration {
  return {
    group: id,
    ListItem: function RegisteredSettingGroupBundleListItem(props) {
      return <SettingGroupBundleListItem id={id} descriptors={descriptors} {...props} />;
    },
    Section: function RegisteredSettingGroupBundle() {
      return (
        <TkFormStack>
          {descriptors.map((descriptor) => (
            <SettingGroupSection key={descriptor.group} descriptor={descriptor} />
          ))}
        </TkFormStack>
      );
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

/**
 * Register an account-only entry (an account-wide setting no shop can except, no `ShopSettingGroup`):
 * its row says what it is and what it decides, and its section is the one given. Translations live
 * under `shopSettings.accountOnly.<id>`.
 */
export function registerAccountEntry(id: string, Section: ComponentType): SettingGroupRegistration {
  return {
    group: id,
    accountOnly: true,
    ListItem: function RegisteredAccountOnlyListItem(props) {
      return <AccountOnlyEntryListItem id={id} {...props} />;
    },
    Section,
  };
}
