import { GQL } from "@rivonclaw/core";
import {
  isShopScopeDraftChanged,
  isShopScopeDraftSaveable,
  shopScopeDraftFrom,
  shopScopeOfDraft,
  type BusinessDeveloperShopScopeDraft,
} from "../../lib/affiliate-bd-shop-scope.js";

/** `regions` / `shopIds` / `shopScopeMode` are the shop access draft (ADR-110). */
export type DeveloperForm = BusinessDeveloperShopScopeDraft & {
  displayName: string;
  creatorDisplayName: string;
  acceptingCreators: boolean;
  creatorIntakeLimitsEnabled: boolean;
  weeklyCreatorLimit: number;
  monthlyCreatorLimit: number;
  agentAssistanceMode: GQL.AffiliateAgentAssistanceMode;
  businessPrompt: string;
  /** Outreach device draft; "" means unbound. */
  deviceId: string;
  /** Read-only: which runner serves this developer's outreach (not edited in the form). */
  executor: string | null;
  escalationChannelId: string;
  escalationRecipientId: string;
};

export function validIntakeLimit(value: number): boolean {
  return Number.isInteger(value) && value > 0 && value <= 2_147_483_647;
}

/** "Specific shops" with nothing selected would silently mean every shop, so it cannot be saved. */
export function validDeveloperShopScope(form: DeveloperForm): boolean {
  return isShopScopeDraftSaveable(form);
}

export function validDeveloperIntake(form: DeveloperForm): boolean {
  return (
    !form.creatorIntakeLimitsEnabled ||
    (validIntakeLimit(form.weeklyCreatorLimit) && validIntakeLimit(form.monthlyCreatorLimit))
  );
}

export const EMPTY_DEVELOPER: DeveloperForm = {
  displayName: "",
  creatorDisplayName: "",
  shopScopeMode: "ALL",
  regions: [],
  shopIds: [],
  acceptingCreators: true,
  creatorIntakeLimitsEnabled: false,
  weeklyCreatorLimit: 100,
  monthlyCreatorLimit: 500,
  agentAssistanceMode: GQL.AffiliateAgentAssistanceMode.AiAssisted,
  businessPrompt: "",
  deviceId: "",
  executor: null,
  escalationChannelId: "",
  escalationRecipientId: "",
};

export type DeveloperFormSource = {
  displayName: string;
  creatorDisplayName?: string | null;
  regions: readonly GQL.ShopRegion[];
  shopIds: readonly string[];
  /** Present when the source is an earlier draft rather than a stored developer. */
  shopScopeMode?: BusinessDeveloperShopScopeDraft["shopScopeMode"];
  acceptingCreators: boolean;
  creatorIntakeLimitsEnabled?: boolean;
  weeklyCreatorLimit?: number;
  monthlyCreatorLimit?: number;
  agentAssistanceMode: GQL.AffiliateAgentAssistanceMode;
  businessPrompt?: string | null;
  deviceId?: string | null;
  executor?: string | null;
  escalationChannelId?: string | null;
  escalationRecipientId?: string | null;
};

/**
 * @param knownShopIds Shops that still exist. Granted ids outside it are
 *   dropped from the draft so a save never sends a deleted shop.
 */
export function developerFormFrom(
  source: DeveloperFormSource,
  knownShopIds?: ReadonlySet<string>,
): DeveloperForm {
  return {
    displayName: source.displayName,
    creatorDisplayName: source.creatorDisplayName ?? "",
    ...shopScopeDraftFrom(source, knownShopIds),
    acceptingCreators: source.acceptingCreators,
    creatorIntakeLimitsEnabled: source.creatorIntakeLimitsEnabled ?? false,
    weeklyCreatorLimit: source.weeklyCreatorLimit ?? 100,
    monthlyCreatorLimit: source.monthlyCreatorLimit ?? 500,
    agentAssistanceMode: source.agentAssistanceMode,
    businessPrompt: source.businessPrompt ?? "",
    deviceId: source.deviceId ?? "",
    executor: source.executor ?? null,
    escalationChannelId: source.escalationChannelId ?? "",
    escalationRecipientId: source.escalationRecipientId ?? "",
  };
}

export function isDeveloperFormDirty(form: DeveloperForm, source: DeveloperFormSource): boolean {
  return (
    form.displayName.trim() !== source.displayName ||
    form.creatorDisplayName.trim() !== (source.creatorDisplayName?.trim() ?? "") ||
    form.agentAssistanceMode !== source.agentAssistanceMode ||
    form.acceptingCreators !== source.acceptingCreators ||
    form.creatorIntakeLimitsEnabled !== (source.creatorIntakeLimitsEnabled ?? false) ||
    form.weeklyCreatorLimit !== (source.weeklyCreatorLimit ?? 100) ||
    form.monthlyCreatorLimit !== (source.monthlyCreatorLimit ?? 500) ||
    isShopScopeDraftChanged(form, source) ||
    form.businessPrompt.trim() !== (source.businessPrompt?.trim() ?? "") ||
    form.deviceId.trim() !== (source.deviceId?.trim() ?? "") ||
    form.escalationChannelId.trim() !== (source.escalationChannelId?.trim() ?? "") ||
    form.escalationRecipientId.trim() !== (source.escalationRecipientId?.trim() ?? "")
  );
}

export function writeDeveloperInputFrom(
  form: DeveloperForm,
  id?: string | null,
  /** The web host has no device: omitting `deviceId` keeps the current binding. */
  options: { includeDevice?: boolean } = {},
): GQL.WriteAffiliateBusinessDeveloperInput {
  return {
    id: id ?? null,
    displayName: form.displayName.trim(),
    creatorDisplayName: form.creatorDisplayName.trim() || null,
    ...shopScopeOfDraft(form),
    acceptingCreators: form.acceptingCreators,
    creatorIntakeLimitsEnabled: form.creatorIntakeLimitsEnabled,
    weeklyCreatorLimit: validIntakeLimit(form.weeklyCreatorLimit) ? form.weeklyCreatorLimit : 100,
    monthlyCreatorLimit: validIntakeLimit(form.monthlyCreatorLimit)
      ? form.monthlyCreatorLimit
      : 500,
    agentAssistanceMode: form.agentAssistanceMode,
    businessPrompt: form.businessPrompt.trim() || null,
    ...(options.includeDevice === false ? {} : { deviceId: form.deviceId.trim() || null }),
    escalationChannelId: form.escalationChannelId.trim() || null,
    escalationRecipientId: form.escalationRecipientId.trim() || null,
  };
}
