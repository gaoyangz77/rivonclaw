import type { ComponentType } from "react";
import { GQL } from "@rivonclaw/core";
import type { SettingGroupDescriptor } from "./rules-types.js";
import {
  BusinessPromptEditor,
  BusinessPromptTemplateBuilder,
} from "./components/BusinessPromptEditor.js";
import { SettingGroupListItem } from "./components/SettingGroupListItem.js";
import { SettingGroupSection } from "./components/SettingGroupSection.js";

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

export const csBusinessPromptGroup: SettingGroupDescriptor<string> = {
  group: GQL.ShopSettingGroup.CsBusinessPrompt,
  id: "csBusinessPrompt",
  modes: [
    GQL.ShopSettingSourceMode.Inherit,
    GQL.ShopSettingSourceMode.Append,
    GQL.ShopSettingSourceMode.Own,
  ],
  emptyValue: "",
  Editor: BusinessPromptEditor,
  TemplateBuilder: BusinessPromptTemplateBuilder,
  readAccountSetting: (defaults) => defaults?.csBusinessPrompt ?? null,
  readShopValue: (shop) => shop.services?.customerService?.businessPrompt ?? "",
  readPlatformText: (shop) => shop.services?.customerService?.platformSystemPrompt ?? "",
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsBusinessPrompt,
    csBusinessPrompt: value,
  }),
  isEmptyValue: (value) => value.trim() === "",
  describeValue: (value) => value,
};

/**
 * The Customer Service setting groups, in order. Adding a group is: its field in the defaults
 * document and model, a descriptor and an editor like the one above, its translations, and a
 * line here. The page shell, the list and the section do not change. Only groups that are
 * built appear.
 */
export const CUSTOMER_SERVICE_SETTING_GROUPS: readonly SettingGroupRegistration[] = [
  registerSettingGroup(csBusinessPromptGroup),
];
