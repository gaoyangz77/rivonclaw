import type { ComponentType } from "react";
import type { GQL } from "@rivonclaw/core";
import type { SettingGroupDescriptor } from "./rules-types.js";
import { SettingGroupListItem } from "./SettingGroupListItem.js";
import { SettingGroupSection } from "./SettingGroupSection.js";

/** A group registered on a rules page: its row in the group list and its section. */
export interface SettingGroupRegistration {
  group: GQL.ShopSettingGroup;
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
