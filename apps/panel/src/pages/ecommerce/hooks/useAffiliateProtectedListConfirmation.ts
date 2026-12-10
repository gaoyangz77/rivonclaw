import { useCallback, useEffect, useSyncExternalStore } from "react";
import { reaction } from "mobx";
import type { GQL } from "@rivonclaw/core";
import {
  AFFILIATE_OPERATIONAL_SETTINGS_QUERY,
  COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION,
} from "../../../api/shops-queries.js";
import { getClient } from "../../../api/apollo-client.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

/** What the account has said about its protected Creator list: not read yet, not confirmed, confirmed. */
type ProtectedListConfirmation = "unknown" | "pending" | "confirmed";

type WorkspaceReader = ReturnType<typeof useEntityStore>["affiliateWorkspace"];

/** A primitive, so the subscription below re-renders only when the answer changes. */
function readConfirmation(workspace: WorkspaceReader): ProtectedListConfirmation {
  const settings = workspace.operationalSettings;
  if (!settings) return "unknown";
  return settings.onboardingCompletedAt ? "confirmed" : "pending";
}

/** One read in flight at a time, however many controls ask. */
let settingsRead: Promise<void> | null = null;

function loadSettings(workspace: WorkspaceReader): void {
  settingsRead ??= getClient()
    .query<{ affiliateOperationalSettings: GQL.AffiliateOperationalSettings }>({
      query: AFFILIATE_OPERATIONAL_SETTINGS_QUERY,
      fetchPolicy: "network-only",
    })
    .then((result) => {
      if (result.data) workspace.setAffiliateOperationalSettings(result.data.affiliateOperationalSettings);
    })
    .catch((error: unknown) => {
      // Not read: the switch then asks for the confirmation, which is the safe side.
      console.error("[affiliate] could not read the protected list confirmation", error);
    })
    .finally(() => {
      settingsRead = null;
    });
}

/**
 * Whether the account has confirmed its protected Creator list (the AI does nothing before that),
 * and the action that confirms it. The answer lives in the entity store; this reads it once when
 * it is not there yet and follows it afterwards.
 */
export function useAffiliateProtectedListConfirmation(): {
  confirmation: ProtectedListConfirmation;
  confirm: () => Promise<void>;
} {
  const workspace = useEntityStore().affiliateWorkspace;
  const confirmation = useSyncExternalStore(
    (onChange) => reaction(() => readConfirmation(workspace), onChange),
    () => readConfirmation(workspace),
  );

  useEffect(() => {
    if (confirmation === "unknown") loadSettings(workspace);
  }, [confirmation, workspace]);

  const confirm = useCallback(async () => {
    const result = await getClient().mutate<{
      completeAffiliateOperationalOnboarding: GQL.AffiliateOperationalSettings;
    }>({ mutation: COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION });
    const settings = result.data?.completeAffiliateOperationalOnboarding;
    if (!settings) throw new Error("completeAffiliateOperationalOnboarding returned no settings");
    workspace.setAffiliateOperationalSettings(settings);
  }, [workspace]);

  return { confirmation, confirm };
}
