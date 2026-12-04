import type { SettingGroupRegistration } from "../../components/rules/setting-group-registration.js";

/**
 * The Affiliate setting groups that a shop may except from the account's default, in order. Adding
 * one is: its field in the defaults document and model, a `SettingGroupDescriptor` with its editor
 * and translations (`shopSettings.groups.<id>`), and a `registerSettingGroup(...)` line here, as
 * Customer Service does in `pages/rules/setting-groups.tsx`. The page, its section and the shared
 * shell do not change. Empty until a group is built; the page then shows no such section.
 */
export const AFFILIATE_SETTING_GROUPS: readonly SettingGroupRegistration[] = [];
