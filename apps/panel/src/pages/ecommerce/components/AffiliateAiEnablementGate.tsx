import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { InfoIcon } from "../../../components/icons.js";
import { TkButton } from "../../../components/design-system/index.js";
import { useToast } from "../../../components/Toast.js";
import {
  AFFILIATE_OPERATIONAL_SETTINGS_QUERY,
  COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION,
} from "../../../api/shops-queries.js";
import { openPanelRoute } from "../../../lib/open-route.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

const CREATORS_PATH = "/commerce/affiliate/creators";

/**
 * Whether the AI may start work on Creators: the one-off setup gate and, once it is passed, its
 * status. The seller confirms the protected Creator list is complete before the AI is enabled, so
 * the gate links to that list on the Creator list page.
 */
export const AffiliateAiEnablementGate = observer(function AffiliateAiEnablementGate() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const workspace = useEntityStore().affiliateWorkspace;
  const [confirmedProtectionBoundary, setConfirmedProtectionBoundary] = useState(false);
  const settingsQuery = useQuery<{
    affiliateOperationalSettings: GQL.AffiliateOperationalSettings;
  }>(AFFILIATE_OPERATIONAL_SETTINGS_QUERY, { fetchPolicy: "cache-and-network" });
  const [completeOnboarding, onboardingState] = useMutation<{
    completeAffiliateOperationalOnboarding: GQL.AffiliateOperationalSettings;
  }>(COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION);
  useEffect(() => {
    if (settingsQuery.data)
      workspace.setAffiliateOperationalSettings(settingsQuery.data.affiliateOperationalSettings);
  }, [settingsQuery.data, workspace]);
  const onboardingComplete = Boolean(workspace.operationalSettings?.onboardingCompletedAt);

  async function finishOnboarding() {
    if (!confirmedProtectionBoundary) return;
    try {
      const result = await completeOnboarding();
      if (result.data?.completeAffiliateOperationalOnboarding) {
        workspace.setAffiliateOperationalSettings(
          result.data.completeAffiliateOperationalOnboarding,
        );
      }
      showToast(t("ecommerce.affiliateTeam.onboardingCompleted"), "success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  return (
    <section
      className="affiliate-protection-boundary affiliate-team-tokens"
      data-tutorial-id="affiliate-rules-gate"
    >
      <div className="affiliate-protection-boundary-head">
        <div className="affiliate-protection-boundary-title">
          <span className="affiliate-protection-boundary-icon">
            <InfoIcon />
          </span>
          <div>
            <span>{t("ecommerce.affiliateTeam.protectionBoundary")}</span>
            <h2>{t("ecommerce.affiliateTeam.onboardingTitle")}</h2>
            <p>
              {t(
                onboardingComplete
                  ? "ecommerce.affiliateTeam.protectionBoundaryReady"
                  : "ecommerce.affiliateTeam.onboardingHint",
              )}
            </p>
          </div>
        </div>
      </div>

      {!onboardingComplete && (
        <div className="affiliate-onboarding-completion">
          <label className="affiliate-onboarding-confirm">
            <input
              type="checkbox"
              checked={confirmedProtectionBoundary}
              onChange={(event) => setConfirmedProtectionBoundary(event.target.checked)}
            />
            <span>{t("ecommerce.affiliateTeam.confirmBoundary")}</span>
          </label>
          <button
            className="btn btn-primary"
            type="button"
            onClick={finishOnboarding}
            disabled={!confirmedProtectionBoundary || onboardingState.loading}
          >
            {t("ecommerce.affiliateTeam.completeSetup")}
          </button>
        </div>
      )}
      <div className="affiliate-protection-boundary-link">
        <TkButton
          variant="secondary"
          onClick={() => openPanelRoute(CREATORS_PATH, { view: "protections" })}
        >
          {t("ecommerce.affiliateRules.protectionListLink")}
        </TkButton>
      </div>
    </section>
  );
});
