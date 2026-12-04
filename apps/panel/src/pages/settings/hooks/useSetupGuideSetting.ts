import { setAssistantDismissed, useOnboardingState } from "../../../lib/onboarding-state.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

/**
 * Shows or hides the setup guide (the onboarding assistant's button and drawer). It reads and writes
 * the same `assistantDismissed` flag as the drawer's own "hide guide" button, so the two always
 * agree. The guide is for account owners, so it is offered to them only (a login that carries no
 * owner flag counts as one).
 *
 * Call this from an `observer` component: the owner flag comes from the entity store.
 */
export function useSetupGuideSetting() {
  const onboarding = useOnboardingState();
  const isOwner = useEntityStore().currentUser?.isOwner ?? true;

  return {
    available: isOwner,
    guideShown: !onboarding.assistantDismissed,
    handleToggleSetupGuide: (shown: boolean) => {
      setAssistantDismissed(!shown);
    },
  };
}
