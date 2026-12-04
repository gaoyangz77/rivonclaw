import { GQL } from "@rivonclaw/core";
import type { SettingGroupDescriptor } from "../../components/rules/rules-types.js";
import {
  registerSettingGroup,
  type SettingGroupRegistration,
} from "../../components/rules/setting-group-registration.js";
import {
  BusinessPromptEditor,
  BusinessPromptTemplateBuilder,
} from "./components/BusinessPromptEditor.js";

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
