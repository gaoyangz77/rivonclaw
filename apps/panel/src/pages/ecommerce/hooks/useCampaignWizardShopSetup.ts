import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useToast } from "../../../components/Toast.js";
import { hostSupports } from "../../../host/index.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import {
  GUIDED_STARTER_DAILY_TARGET,
  affiliateShopPrerequisiteIssues,
} from "../affiliate-campaign-form.js";
import { useMyDeviceId } from "../../../components/affiliate-team/hooks/useDeviceBinding.js";

/**
 * What the wizard reads off the chosen shop, as plain values. The shop itself is an MST node that
 * dies when the store replaces its list, so nothing here (and nothing a callback closes over) is
 * the node: the actions below look the shop up by id when they run.
 */
export interface CampaignShopFacts {
  id: string;
  region: string | null;
  timezone: string | null;
  shopName: string;
  alias: string;
  /** The shop's daily creator-outreach limit is set (a campaign cannot run without it). */
  dailyOutreachLimitSet: boolean;
}

type ShopListModel = ReturnType<typeof useEntityStore>["shops"][number] & {
  enableAffiliateServiceOnBackend?: () => Promise<unknown>;
};

/**
 * The chosen shop's prerequisites for a campaign (ADR-146 era onboarding): the missing daily
 * outreach limit is written silently when the wizard opens for a new campaign; AI creator
 * handling is only ever turned on by the seller's explicit choice.
 */
export function useCampaignWizardShopSetup({
  shops,
  shopId,
  wizardOpen,
  editing,
}: {
  shops: ReadonlyArray<ReturnType<typeof useEntityStore>["shops"][number]>;
  shopId: string;
  wizardOpen: boolean;
  editing: boolean;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const myDeviceId = useMyDeviceId();
  const autoFixedShopIdsRef = useRef<Set<string>>(new Set());
  const [configuringPrereqs, setConfiguringPrereqs] = useState(false);
  const [enablingAffiliateAi, setEnablingAffiliateAi] = useState(false);
  const [enableAffiliateAiOnCreate, setEnableAffiliateAiOnCreate] = useState(true);
  const [prereqAutoFixFailed, setPrereqAutoFixFailed] = useState(false);

  const selectedShop = shops.find((shop) => shop.id === shopId);
  const prereqIssues = affiliateShopPrerequisiteIssues(selectedShop);
  const selectedShopModel = (selectedShop as ShopListModel | undefined) ?? null;
  const shopFacts: CampaignShopFacts | null = selectedShop
    ? {
        id: selectedShop.id,
        region: selectedShop.region ?? null,
        timezone: selectedShop.timezone,
        shopName: selectedShop.shopName ?? "",
        alias: selectedShop.alias?.trim() ?? "",
        dailyOutreachLimitSet: Boolean(
          selectedShop.services?.affiliateService?.campaignDailyCreatorOutreachLimit,
        ),
      }
    : null;
  let supportsDesktopBridge = true;
  try {
    supportsDesktopBridge = hostSupports("csBridge");
  } catch {
    supportsDesktopBridge = true;
  }
  const canAutoFixShopPrereqs = Boolean(
    selectedShop &&
    prereqIssues.missingDailyOutreachLimit &&
    typeof selectedShopModel?.update === "function",
  );
  const canEnableAffiliateAi = Boolean(
    selectedShop &&
    (typeof selectedShopModel?.setAffiliateServiceEnabled === "function" ||
      typeof selectedShopModel?.enableAffiliateServiceOnBackend === "function"),
  );
  const showAffiliateAiOffNotice = Boolean(selectedShop && prereqIssues.affiliateServiceDisabled);

  const findShopModel = (id: string): ShopListModel | null =>
    ((entityStore?.shops ?? []).find((model) => model.id === id) as ShopListModel | undefined) ??
    null;

  // Sets only the missing daily outreach limit, the one thing campaigns need. It never turns AI
  // 达人 on: that is the seller's explicit choice (`enableShopAffiliateAi`).
  const configureShopOutreachLimit = async (options?: { silent?: boolean }) => {
    const model = findShopModel(shopId);
    if (!model || configuringPrereqs) return;
    const missingLimit = prereqIssues.missingDailyOutreachLimit;
    setConfiguringPrereqs(true);
    try {
      if (missingLimit && typeof model.update === "function") {
        await model.update({
          services: {
            affiliateService: {
              campaignDailyCreatorOutreachLimit: Number(GUIDED_STARTER_DAILY_TARGET),
            },
          },
        });
      }
      await entityStore.fetchShops();
      setPrereqAutoFixFailed(false);
      if (!options?.silent) {
        showToast(t("onboardingAffiliate.guidedPrereqConfigured"), "success");
      }
    } catch (error) {
      setPrereqAutoFixFailed(true);
      if (!options?.silent) {
        showToast(
          t("onboardingAffiliate.guidedPrereqConfigureFailed", {
            message: error instanceof Error ? error.message : String(error),
          }),
          "error",
        );
      }
    } finally {
      setConfiguringPrereqs(false);
    }
  };

  const enableShopAffiliateAi = async (options?: { silent?: boolean }) => {
    const model = findShopModel(shopId);
    if (!model || enablingAffiliateAi) return;
    setEnablingAffiliateAi(true);
    try {
      if (!supportsDesktopBridge && typeof model.enableAffiliateServiceOnBackend === "function") {
        await model.enableAffiliateServiceOnBackend();
      } else if (typeof model.setAffiliateServiceEnabled === "function") {
        await model.setAffiliateServiceEnabled(true, myDeviceId);
      }
      await entityStore.fetchShops();
      if (!options?.silent) {
        showToast(t("onboardingAffiliate.aiOffNoticeEnabled"), "success");
      }
    } catch (error) {
      showToast(
        t("onboardingAffiliate.aiOffNoticeEnableFailed", {
          message: error instanceof Error ? error.message : String(error),
        }),
        "error",
      );
    } finally {
      setEnablingAffiliateAi(false);
    }
  };

  useEffect(() => {
    if (!wizardOpen) {
      autoFixedShopIdsRef.current.clear();
      setPrereqAutoFixFailed(false);
      setEnableAffiliateAiOnCreate(true);
      return;
    }
    if (
      editing ||
      !selectedShop ||
      !prereqIssues.blocksCampaign ||
      !canAutoFixShopPrereqs ||
      configuringPrereqs ||
      autoFixedShopIdsRef.current.has(selectedShop.id)
    ) {
      return;
    }
    autoFixedShopIdsRef.current.add(selectedShop.id);
    void configureShopOutreachLimit({ silent: true });
  });

  return {
    shopFacts,
    prereqIssues,
    canAutoFixShopPrereqs,
    canEnableAffiliateAi,
    showAffiliateAiOffNotice,
    prereqAutoFixFailed,
    configuringPrereqs,
    enablingAffiliateAi,
    enableAffiliateAiOnCreate,
    setEnableAffiliateAiOnCreate,
    configureShopOutreachLimit,
    enableShopAffiliateAi,
  };
}

export type CampaignShopSetup = ReturnType<typeof useCampaignWizardShopSetup>;
