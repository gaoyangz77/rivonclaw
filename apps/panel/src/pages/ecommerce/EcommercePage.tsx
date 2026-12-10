import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { TkConfirmDialog as ConfirmDialog } from "../../components/design-system/index.js";
import {
  TkAlert,
  TkEmptyState,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
} from "../../components/design-system/index.js";
import { observer } from "mobx-react-lite";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useToast } from "../../components/Toast.js";
import { drawerTabFromLink, hasUpgradeRequired } from "./ecommerce-utils.js";
import type { DrawerTab } from "./ecommerce-types.js";
import { useOAuthFlow } from "./hooks/useOAuthFlow.js";
import { useWarehouseMappingAvailable } from "./hooks/useWarehouseMappingAvailable.js";
import { backendExecutorErrorKey } from "../../lib/backend-executor-errors.js";
import { ShopTable } from "./components/ShopTable.js";
import { ConnectShopModal } from "../../components/ecommerce/ConnectShopModal.js";
import { ShopDrawer } from "./components/ShopDrawer.js";
import { useWorkspaceTab, useWorkspaceViewWriter } from "../../lib/workspace-tab-context.js";

export const EcommercePage = observer(function EcommercePage() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const shops = entityStore.shops;
  const platformApps = entityStore.platformApps;

  const { showToast } = useToast();

  // Loading flags
  const [_platformAppsLoading, setPlatformAppsLoading] = useState(false);

  // Top-level UI state
  // The shop whose drawer is open and the drawer's tab are part of the address: a link starts the
  // page with them, and the effect below reports what is open from then on.
  const linkedView = useWorkspaceTab().view;
  const writeView = useWorkspaceViewWriter();
  const [selectedShopId, setSelectedShopId] = useState<string | null>(
    () => linkedView.shop || null,
  );
  const [upgradePrompt, setUpgradePrompt] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(() => Boolean(linkedView.shop));
  const [activeTab, setActiveTab] = useState<DrawerTab>(() =>
    drawerTabFromLink(linkedView.tab, true),
  );
  const [confirmDeleteShopId, setConfirmDeleteShopId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [shopsLoading, setShopsLoading] = useState(false);
  const [shopsLoadError, setShopsLoadError] = useState<string | null>(null);

  const selectedShop = shops.find((s) => s.id === selectedShopId) ?? null;
  const warehouseMappingAvailable = useWarehouseMappingAvailable();
  // The warehouse tab exists only where the account can map warehouses. A link to a tab that is
  // missing (or that no longer exists, like the removed Customer Service and Affiliate tabs) shows
  // the overview.
  const shownTab = drawerTabFromLink(activeTab, warehouseMappingAvailable);
  // A shop the account does not have (a stale link) opens nothing.
  const openShopId = drawerOpen && selectedShop ? selectedShop.id : null;
  useEffect(() => {
    writeView({
      shop: openShopId,
      tab: openShopId && shownTab !== "overview" ? shownTab : null,
    });
  }, [openShopId, shownTab]); // eslint-disable-line react-hooks/exhaustive-deps

  // Hooks
  const oauthFlow = useOAuthFlow();

  // ── Error handler ──
  function handleError(err: unknown, fallbackKey: string) {
    const executorKey = backendExecutorErrorKey(err);
    if (executorKey) {
      setUpgradePrompt(false);
      showToast(t(executorKey), "error");
    } else if (hasUpgradeRequired(err)) {
      setUpgradePrompt(true);
    } else {
      setUpgradePrompt(false);
      showToast(err instanceof Error ? err.message : t(fallbackKey), "error");
    }
  }

  // ── Fetch helpers ──
  async function handleFetchPlatformApps() {
    setPlatformAppsLoading(true);
    try {
      await entityStore.fetchPlatformApps();
    } catch {
      /* ignore */
    } finally {
      setPlatformAppsLoading(false);
    }
  }
  // ── Effects ──

  // On open: the shop list unless startup just read it, and the platform apps unless loaded.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setShopsLoading(true);
    setShopsLoadError(null);
    void entityStore
      .ensureShopsLoaded()
      .catch((err) => {
        if (!cancelled) {
          setShopsLoadError(
            err instanceof Error
              ? err.message
              : t("common.operationFailed", { message: String(err) }),
          );
        }
      })
      .finally(() => {
        if (!cancelled) setShopsLoading(false);
      });
    if (entityStore.platformApps.length === 0) handleFetchPlatformApps();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // ── Handlers ──

  async function handleRefreshShops() {
    setRefreshing(true);
    setShopsLoadError(null);
    try {
      await Promise.all([entityStore.fetchShops(), handleFetchPlatformApps()]);
    } catch (err) {
      setShopsLoadError(
        err instanceof Error
          ? err.message
          : t("common.operationFailed", { message: String(err) }),
      );
    } finally {
      setRefreshing(false);
    }
  }

  /**
   * After an authorization completes, both the shop list and billing change: a
   * first shop's authorization also grants its onboarding trial on the backend.
   * Refreshing only the shops left the drawer on the pre-authorization billing
   * overview, offering to sell a service the seller was already trialling.
   */
  async function handleShopAuthorized() {
    await Promise.all([entityStore.fetchShops(), entityStore.refreshBilling()]);
    setConnectModalOpen(false);
  }

  function handleConnectShop(platformAppId: string) {
    if (!platformAppId) return;
    setUpgradePrompt(false);
    oauthFlow
      .initiateOAuth(platformAppId, handleShopAuthorized, (err) =>
        handleError(err, "ecommerce.oauthFailed"),
      )
      .catch(() => {}); // Error already handled by onError callback
  }

  async function handleReauthorize(shopId: string) {
    const shop = shops.find((s) => s.id === shopId);
    const appId = shop?.platformAppId ?? "";
    if (!appId) {
      showToast(t("ecommerce.oauthFailed"), "error");
      return;
    }
    setUpgradePrompt(false);
    try {
      await oauthFlow.initiateOAuth(appId, handleShopAuthorized, (err) =>
        handleError(err, "ecommerce.oauthFailed"),
      );
      // Open modal after OAuth URL is set (initiateOAuth sets oauthWaiting on success)
      setConnectModalOpen(true);
    } catch {
      // Error already handled by the onError callback
    }
  }

  async function handleDeleteShop(shopId: string) {
    setConfirmDeleteShopId(null);
    setUpgradePrompt(false);
    try {
      const shop = shops.find((s) => s.id === shopId);
      if (!shop) throw new Error(`Shop ${shopId} not found`);
      await shop.delete();
      await entityStore.fetchShops();
      if (selectedShopId === shopId) {
        closeDrawer();
      }
      showToast(t("ecommerce.disconnectSuccess"), "success");
    } catch (err) {
      handleError(err, "ecommerce.deleteFailed");
    }
  }

  async function handleUpdateAlias(shopId: string, alias: string) {
    setUpgradePrompt(false);
    try {
      const shop = shops.find((s) => s.id === shopId);
      if (!shop) throw new Error(`Shop ${shopId} not found`);
      await (
        shop as typeof shop & { updateAlias: (nextAlias: string) => Promise<unknown> }
      ).updateAlias(alias);
    } catch (err) {
      handleError(err, "ecommerce.updateFailed");
      throw err;
    }
  }

  function openDrawer(shopId: string) {
    setSelectedShopId(shopId);
    setActiveTab("overview");
    setUpgradePrompt(false);
    setDrawerOpen(true);
  }

  function closeDrawer() {
    setDrawerOpen(false);
    // Delay clearing selection so close animation plays
    setTimeout(() => {
      setSelectedShopId(null);
      setUpgradePrompt(false);
    }, 300);
  }

  // ── Render ──

  if (authChecking) {
    return (
      <TkPageFrame>
        <TkLoadingState label={t("common.loading")} />
      </TkPageFrame>
    );
  }

  if (!user) {
    return (
      <TkPageFrame>
        <TkPanel>
          <TkEmptyState title={t("auth.loginRequired")} description={t("auth.loginFromSidebar")} />
        </TkPanel>
      </TkPageFrame>
    );
  }

  return (
    <TkPageFrame className="ecommerce-shops-page">
      <TkPageHeader
        title={t("ecommerce.title")}
        description={t("ecommerce.subtitle")}
        data-tutorial-id="shops-header"
      />

      {upgradePrompt && <TkAlert tone="info">{t("ecommerce.upgradeRequired")}</TkAlert>}

      {/* Shop Table */}
      <ShopTable
        shops={shops}
        loading={shopsLoading}
        loadError={shopsLoadError}
        oauthLoading={oauthFlow.oauthLoading}
        oauthWaiting={oauthFlow.oauthWaiting}
        refreshing={refreshing}
        onRefresh={handleRefreshShops}
        onAddShop={() => {
          oauthFlow.resetOAuthUI();
          setConnectModalOpen(true);
        }}
        onUpdateAlias={handleUpdateAlias}
        onOpenDrawer={openDrawer}
        onReauthorize={handleReauthorize}
        onRequestDelete={setConfirmDeleteShopId}
      />

      {/* Add Shop Modal */}
      <ConnectShopModal
        isOpen={connectModalOpen}
        onClose={() => {
          if (oauthFlow.oauthWaiting) {
            oauthFlow.cleanupOAuthWait();
          }
          setConnectModalOpen(false);
        }}
        platformApps={platformApps}
        oauthLoading={oauthFlow.oauthLoading}
        oauthWaiting={oauthFlow.oauthWaiting}
        oauthAuthUrl={oauthFlow.oauthAuthUrl}
        linkCopied={oauthFlow.linkCopied}
        onConnectShop={handleConnectShop}
        onCopyAuthUrl={oauthFlow.handleCopyAuthUrl}
        onCancelOAuth={() => {
          oauthFlow.cleanupOAuthWait();
          setConnectModalOpen(false);
        }}
      />

      {/* Shop Detail Drawer */}
      <ShopDrawer
        shopId={selectedShopId}
        isOpen={openShopId !== null}
        onClose={closeDrawer}
        activeTab={shownTab}
        onTabChange={setActiveTab}
        upgradePrompt={upgradePrompt}
        warehouseMappingAvailable={warehouseMappingAvailable}
      />

      {/* Delete Shop Confirm */}
      <ConfirmDialog
        isOpen={confirmDeleteShopId !== null}
        title={t("ecommerce.disconnect")}
        message={t("ecommerce.confirmDisconnect")}
        confirmLabel={t("ecommerce.disconnect")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => confirmDeleteShopId && handleDeleteShop(confirmDeleteShopId)}
        onCancel={() => setConfirmDeleteShopId(null)}
      />
    </TkPageFrame>
  );
});
