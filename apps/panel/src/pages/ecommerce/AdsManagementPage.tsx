import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { computed, reaction } from "mobx";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkConfirmDialog as ConfirmDialog,
  TkAlert,
  TkButton,
  TkCluster,
  TkLoadingState,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkPageFrame,
  TkPageHeader,
} from "../../components/design-system/index.js";
import { ModuleNuxBanner } from "../../components/onboarding/ModuleNuxBanner.js";
import {
  AdsIcon,
  CheckIcon,
  CopyIcon,
  RefreshIcon,
} from "../../components/icons.js";
import { usePlanFeature } from "../../components/billing/usePlanAccess.js";
import { PlanFeatureNotice, PlanRefusalAlert, isPlanRefusal } from "../../components/billing/PlanNotices.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useToast } from "../../components/Toast.js";
import { getHost } from "../../host/index.js";
import { OAUTH_TIMEOUT_MS } from "./ecommerce-utils.js";
import { buildShopCoverageGroups, type ShopCoverageGroup } from "./ads-readiness.js";
import { AdsSummaryStrip } from "./components/ads/AdsSummaryStrip.js";
import { AdvertiserAccountsPanel } from "./components/ads/AdvertiserAccountsPanel.js";
import { ShopCoveragePanel } from "./components/ads/ShopCoveragePanel.js";

export const AdsManagementPage = observer(function AdsManagementPage() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [oauthWaiting, setOauthWaiting] = useState(false);
  const [oauthAuthUrl, setOauthAuthUrl] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [confirmDisconnectId, setConfirmDisconnectId] = useState<string | null>(null);
  // Connecting an ads account is the GMV Max ads feature of the plan (ADR-136 §4); what the
  // backend still serves keeps showing, only the controls that would be refused are off.
  const adsLocked = usePlanFeature(GQL.PlanFeature.GmvMaxAds).state === "missing";
  const [planRefusal, setPlanRefusal] = useState<unknown>(null);

  const baselineAdvertiserIdsRef = useRef<Set<string>>(new Set());
  const baselineAdvertiserStatusRef = useRef<Map<string, string>>(new Map());
  const oauthCompletionHandledRef = useRef(false);
  const unsubscribeAdsOAuthRef = useRef<(() => void) | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const summaryComputed = useMemo(
    () =>
      computed(() => {
        const advertisers = entityStore.adsAdvertisers;
        let authorizedCount = 0;
        let attentionCount = 0;
        for (const advertiser of advertisers) {
          if (advertiser.auth.status === "AUTHORIZED") authorizedCount += 1;
          if (advertiser.syncHealthStatus === "FAILED" || advertiser.auth.status !== "AUTHORIZED") {
            attentionCount += 1;
          }
        }
        return {
          totalAdvertisers: advertisers.length,
          authorizedCount,
          attentionCount,
          totalShops: entityStore.shops.length,
        };
      }),
    [entityStore],
  );
  const summary = summaryComputed.get();

  const shopCoverageGroupsComputed = useMemo(
    () =>
      computed<ShopCoverageGroup[]>(() =>
        buildShopCoverageGroups(
          entityStore.shops,
          entityStore.adsAdvertisers,
          entityStore.adsStoreBindings,
        ),
      ),
    [entityStore],
  );
  const shopCoverageGroups = shopCoverageGroupsComputed.get();

  const coveredShopCount = useMemo(() => {
    let count = 0;
    for (const group of shopCoverageGroups) {
      count += group.connectedCount;
    }
    return count;
  }, [shopCoverageGroups]);

  const cleanupOAuthWait = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (unsubscribeAdsOAuthRef.current) {
      unsubscribeAdsOAuthRef.current();
      unsubscribeAdsOAuthRef.current = null;
    }
    setOauthWaiting(false);
    setOauthAuthUrl(null);
    setLinkCopied(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadOnMount() {
      const adsFresh =
        typeof entityStore.adsLoadedAt === "number" && Date.now() - entityStore.adsLoadedAt < 60_000;
      const shouldFetchShops =
        entityStore.shops.length === 0 && entityStore.shopLifecycle?.status !== "ready";
      const needsSpinner = !adsFresh || shouldFetchShops;
      if (needsSpinner) setLoading(true);
      setLoadError(null);
      try {
        await Promise.all([
          entityStore.ensureAdsLoaded(),
          shouldFetchShops ? entityStore.fetchShops() : Promise.resolve(),
        ]);
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : t("adsManagement.loadFailed");
          setLoadError(message);
          showToast(message, "error");
        }
      } finally {
        if (!cancelled && needsSpinner) {
          setLoading(false);
        }
      }
    }
    void loadOnMount();
    return () => {
      cancelled = true;
      cleanupOAuthWait();
    };
    // Mount-only initial load; manual refreshes use handleRefresh().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!oauthWaiting) return;
    return reaction(
      () => {
        if (oauthCompletionHandledRef.current) return false;
        for (const advertiser of entityStore.adsAdvertisers) {
          if (!baselineAdvertiserIdsRef.current.has(advertiser.id)) return true;
          if (
            baselineAdvertiserStatusRef.current.get(advertiser.id) !== "AUTHORIZED" &&
            advertiser.auth.status === "AUTHORIZED"
          ) {
            return true;
          }
        }
        return false;
      },
      (completed) => {
        if (!completed || oauthCompletionHandledRef.current) return;
        oauthCompletionHandledRef.current = true;
        cleanupOAuthWait();
        showToast(t("adsManagement.oauthSuccess"), "success");
      },
      { fireImmediately: true },
    );
  }, [cleanupOAuthWait, entityStore, oauthWaiting, showToast, t]);

  const startAdsOAuthListener = useCallback(() => {
    if (unsubscribeAdsOAuthRef.current) {
      unsubscribeAdsOAuthRef.current();
    }
    unsubscribeAdsOAuthRef.current = getHost().events.subscribe("ads-oauth-complete", (raw) => {
      if (oauthCompletionHandledRef.current) return;
      const payload = raw as { advertiserCount?: unknown };
      const advertiserCount =
        typeof payload.advertiserCount === "number" ? payload.advertiserCount : undefined;
      if (advertiserCount !== undefined && advertiserCount <= 0) {
        oauthCompletionHandledRef.current = true;
        cleanupOAuthWait();
        showToast(t("adsManagement.oauthFailed"), "error");
        return;
      }

      oauthCompletionHandledRef.current = true;
      cleanupOAuthWait();
      // Desktop applies the scoped Ads delta and streams MST patches to this Panel.
      showToast(t("adsManagement.oauthSuccess"), "success");
    });
  }, [cleanupOAuthWait, showToast, t]);

  const handleRefresh = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      await Promise.all([entityStore.ensureAdsLoaded({ force: true }), entityStore.fetchShops()]);
    } catch (err) {
      const message = err instanceof Error ? err.message : t("adsManagement.loadFailed");
      setLoadError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }, [entityStore, showToast, t]);

  const handleConnectBusiness = useCallback(async () => {
    setOauthLoading(true);
    setPlanRefusal(null);
    oauthCompletionHandledRef.current = false;
    baselineAdvertiserIdsRef.current = new Set(
      entityStore.adsAdvertisers.map((advertiser) => advertiser.id),
    );
    baselineAdvertiserStatusRef.current = new Map(
      entityStore.adsAdvertisers.map((advertiser) => [advertiser.id, advertiser.auth.status]),
    );

    try {
      const { authUrl } = await entityStore.initiateTikTokAdsOAuth();
      setOauthAuthUrl(authUrl);
      startAdsOAuthListener();
      setOauthWaiting(true);

      timeoutRef.current = setTimeout(() => {
        oauthCompletionHandledRef.current = true;
        cleanupOAuthWait();
        showToast(t("adsManagement.oauthTimeout"), "error");
      }, OAUTH_TIMEOUT_MS);
    } catch (err) {
      if (isPlanRefusal(err)) setPlanRefusal(err);
      else showToast(err instanceof Error ? err.message : t("adsManagement.oauthFailed"), "error");
    } finally {
      setOauthLoading(false);
    }
  }, [cleanupOAuthWait, entityStore, showToast, startAdsOAuthListener, t]);

  const handleCopyAuthUrl = useCallback(async () => {
    if (!oauthAuthUrl) return;
    try {
      await navigator.clipboard.writeText(oauthAuthUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2_000);
    } catch {
      showToast(t("adsManagement.copyFailed"), "error");
    }
  }, [oauthAuthUrl, showToast, t]);

  const handleRequestDisconnect = useCallback((id: string) => {
    setConfirmDisconnectId(id);
  }, []);

  const handleDisconnect = useCallback(
    async (id: string) => {
      setConfirmDisconnectId(null);
      try {
        const advertiser = entityStore.adsAdvertisers.find((item) => item.id === id);
        if (!advertiser) throw new Error(`Ads advertiser ${id} not found`);
        await advertiser.disconnect();
        await entityStore.ensureAdsLoaded({ force: true });
        showToast(t("adsManagement.disconnectSuccess"), "success");
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : t("adsManagement.disconnectFailed"),
          "error",
        );
      }
    },
    [entityStore, showToast, t],
  );

  return (
    <TkPageFrame>
      <TkPageHeader
        title={t("adsManagement.title")}
        description={t("adsManagement.subtitle")}
        data-tutorial-id="ads-header"
        actions={
          <div className="tk-v1-page-action-group" data-tutorial-id="ads-actions">
            <TkButton
              leadingIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={loading || oauthWaiting}
            >
              {loading ? t("common.loading") : t("common.refresh")}
            </TkButton>
            <TkButton
              variant="primary"
              leadingIcon={<AdsIcon />}
              onClick={handleConnectBusiness}
              disabled={oauthLoading || oauthWaiting || adsLocked}
            >
              {oauthLoading ? t("common.loading") : t("adsManagement.connectBusiness")}
            </TkButton>
          </div>
        }
      />

      <PlanFeatureNotice feature={GQL.PlanFeature.GmvMaxAds} subject={t("adsManagement.title")} />
      <PlanRefusalAlert error={planRefusal} subject={t("adsManagement.title")} />
      {loadError && (
        <TkAlert
          tone="danger"
          actions={
            <TkButton size="sm" onClick={handleRefresh} disabled={loading || oauthWaiting}>
              {t("common.refresh")}
            </TkButton>
          }
        >
          {loadError}
        </TkAlert>
      )}

      <ModuleNuxBanner
        moduleKey="ads"
        title={t("onboardingModules.adsGuideTitle")}
        badgeLabel={t("onboardingModules.adsReadOnlyBadge")}
        badgeTone="success"
        description={t("onboardingModules.adsGuideDesc")}
        ctaLabel={
          summary.totalAdvertisers === 0 ? t("onboardingModules.adsConnectBtn") : undefined
        }
        alreadyConfigured={summary.totalAdvertisers > 0}
        onCtaClick={
          summary.totalAdvertisers === 0 ? () => void handleConnectBusiness() : undefined
        }
        ctaLoading={oauthLoading}
        ctaDisabled={oauthLoading || oauthWaiting || adsLocked}
      />

      <AdsSummaryStrip
        totalAdvertisers={summary.totalAdvertisers}
        authorizedCount={summary.authorizedCount}
        attentionCount={summary.attentionCount}
        coveredShopCount={coveredShopCount}
        totalShops={summary.totalShops}
      />

      <AdvertiserAccountsPanel
        loading={loading}
        oauthLoading={oauthLoading}
        oauthWaiting={oauthWaiting}
        connectLocked={adsLocked}
        onConnectBusiness={handleConnectBusiness}
        onRequestDisconnect={handleRequestDisconnect}
      />

      <ShopCoveragePanel
        loading={loading}
        shopCoverageGroups={shopCoverageGroups}
        totalShops={summary.totalShops}
      />

      <Modal
        isOpen={oauthWaiting}
        onClose={cleanupOAuthWait}
        title={t("adsManagement.oauthModalTitle")}
        preventBackdropClose={oauthWaiting}
        size="md"
        padding="none"
      >
        <TkModalBody className="oauth-flow">
          <div className="oauth-flow-step">
            <span className="oauth-flow-step-num">1</span>
            <span className="oauth-flow-step-text">{t("adsManagement.openAuthLink")}</span>
          </div>
          <div className="auth-link-box">
            <div className="auth-link-url-row">
              <div className="auth-link-url">{oauthAuthUrl}</div>
              <TkCluster justify="end">
                <TkButton
                  variant="ghost"
                  size="sm"
                  leadingIcon={linkCopied ? <CheckIcon /> : <CopyIcon />}
                  onClick={handleCopyAuthUrl}
                >
                  {linkCopied ? t("common.copied") : t("common.copy")}
                </TkButton>
              </TkCluster>
            </div>
          </div>
          <TkAlert tone="info">{t("adsManagement.oauthHint")}</TkAlert>
          <div className="oauth-flow-step">
            <span className="oauth-flow-step-num">2</span>
            <span className="oauth-flow-step-text">{t("adsManagement.waitingAuth")}</span>
          </div>
          <TkLoadingState size="inline" label={t("adsManagement.waitingAuth")} />
        </TkModalBody>
        <TkModalFooter
          cancel={<TkButton onClick={cleanupOAuthWait}>{t("common.cancel")}</TkButton>}
        />
      </Modal>

      <ConfirmDialog
        isOpen={confirmDisconnectId !== null}
        title={t("adsManagement.disconnect")}
        message={t("adsManagement.confirmDisconnect")}
        confirmLabel={t("adsManagement.disconnect")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => confirmDisconnectId && handleDisconnect(confirmDisconnectId)}
        onCancel={() => setConfirmDisconnectId(null)}
      />
    </TkPageFrame>
  );
});
