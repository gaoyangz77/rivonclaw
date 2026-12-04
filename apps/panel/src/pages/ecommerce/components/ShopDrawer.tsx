import { computed } from "mobx";
import { observer } from "mobx-react-lite";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkIconButton,
  TkModal,
  TkPrivate,
  TkTabs,
} from "../../../components/design-system/index.js";
import { ChevronRightIcon, CloseIcon, ShopIcon } from "../../../components/icons.js";
import { formatShopRegionLabel } from "../../../lib/ecommerce-labels.js";
import { shopDisplayLabel } from "../../../lib/shop-display.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";
import { getAuthStatusBadgeTone } from "../ecommerce-utils.js";
import {
  createAdsReadinessIndex,
  navigateToAdsManagement,
  readinessBadgeTone,
} from "../ads-readiness.js";
import { AiCustomerServiceTab } from "./AiCustomerServiceTab.js";
import { InventoryManagementTab } from "./InventoryManagementTab.js";
import { AffiliateManagementTab } from "./AffiliateManagementTab.js";
import type { AffiliateSamplePerformanceFollowUpInput } from "./AffiliateManagementTab.js";
import { ShopAiStateBadge } from "../../../components/ecommerce/ShopAiStateBadge.js";
import { CustomerServiceBillingCta } from "../../../components/billing/CustomerServiceBillingCta.js";
import { isAccountServiceEntitlement } from "../../../components/billing/billing-labels.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import type { DrawerTab } from "../ecommerce-types.js";
import type { UnpaidReachoutStageDraft } from "../EcommercePage.js";

const workspaceSectionId = (tab: DrawerTab, section: string) => `shop-workspace-${tab}-${section}`;
const ADS_ACCOUNT_COLLAPSE_THRESHOLD = 4;
const SHOW_REVIEW_MANAGEMENT_SETTINGS = true;

interface ShopDrawerProps {
  shopId: string | null;
  isOpen: boolean;
  onClose: () => void;
  activeTab: DrawerTab;
  onTabChange: (tab: DrawerTab) => void;
  upgradePrompt: boolean;
  /** Whether the warehouse-mapping tab exists: the account has a WMS connection and the plan feature. */
  warehouseMappingAvailable: boolean;
  // AI CS tab props
  editBusinessPrompt: string;
  onEditBusinessPrompt: (value: string) => void;
  savingSettings: boolean;
  onSaveBusinessPrompt: () => void;
  selectedRunProfileId: string;
  runProfileOptions: Array<{ value: string; label: string }>;
  selectedRunProfile: { selectedToolIds: string[] } | null;
  savingRunProfile: boolean;
  onRunProfileChange: (profileId: string) => void;
  draftUnpaidReachoutEnabled: boolean;
  draftUnpaidReachoutStages: UnpaidReachoutStageDraft[];
  draftUnpaidExperimentEnabled: boolean;
  draftUnpaidHoldoutPercent: string;
  onToggleUnpaidReachoutEnabled: (value: boolean) => void;
  onDraftUnpaidReachoutStagesChange: (value: UnpaidReachoutStageDraft[]) => void;
  onDraftUnpaidExperimentEnabledChange: (value: boolean) => void;
  onDraftUnpaidHoldoutPercentChange: (value: string) => void;
  draftReviewOptimizationEnabled: boolean;
  draftBadReviewReachoutEnabled: boolean;
  draftBadReviewReachoutMode: GQL.BadReviewFollowUpMode;
  draftBadReviewReachoutStars: string;
  draftBadReviewReachoutRecentDays: string;
  draftBadReviewReachoutMaxAttempts: string;
  savingReviewOptimizationSettings: boolean;
  onToggleReviewOptimizationEnabled: (value: boolean) => void;
  onToggleBadReviewReachoutEnabled: (value: boolean) => void;
  onDraftBadReviewReachoutModeChange: (value: GQL.BadReviewFollowUpMode) => void;
  onDraftBadReviewReachoutStarsChange: (value: string) => void;
  onDraftBadReviewReachoutRecentDaysChange: (value: string) => void;
  onDraftBadReviewReachoutMaxAttemptsChange: (value: string) => void;
  onSaveReviewOptimizationSettings: () => void;
  savingEscalation: boolean;
  draftEscalationChannel: string;
  draftEscalationRecipient: string;
  escalationChannelSelectOptions: Array<{ value: string; label: string }>;
  escalationRecipientOptions: Array<{ value: string; label: string }>;
  onDraftEscalationChannelChange: (value: string) => void;
  onEscalationRecipientChange: (value: string) => void;
  myDeviceId: string | null;
  togglingBindShopId: string | null;
  onBindDevice: (shopId: string) => void;
  onUnbindDevice: (shopId: string) => void;
  selectedAffiliateRunProfileId: string;
  selectedAffiliateRunProfile: { selectedToolIds: string[] } | null;
  savingAffiliateRunProfile: boolean;
  onAffiliateRunProfileChange: (profileId: string) => void;
  editAffiliateBusinessPrompt: string;
  onEditAffiliateBusinessPrompt: (value: string) => void;
  editAffiliateMinExpectedSalesUnits: string;
  onEditAffiliateMinExpectedSalesUnits: (value: string) => void;
  onCommitAffiliateMinExpectedSalesUnits: () => void;
  savingAffiliateSettings: boolean;
  onSaveAffiliateBusinessPrompt: () => void;
  onSaveAffiliateDailyCreatorOutreachLimit: (limit: number) => Promise<void>;
  onSaveAffiliateSamplePerformanceFollowUp: (
    input: AffiliateSamplePerformanceFollowUpInput,
  ) => Promise<void>;
  togglingAffiliateBindShopId: string | null;
  onBindAffiliateDevice: (shopId: string) => void;
  onUnbindAffiliateDevice: (shopId: string) => void;
}

export const ShopDrawer = observer(function ShopDrawer({
  shopId,
  isOpen,
  onClose,
  activeTab,
  onTabChange,
  upgradePrompt,
  warehouseMappingAvailable,
  editBusinessPrompt,
  onEditBusinessPrompt,
  savingSettings,
  onSaveBusinessPrompt,
  selectedRunProfileId,
  runProfileOptions,
  selectedRunProfile,
  savingRunProfile,
  onRunProfileChange,
  draftUnpaidReachoutEnabled,
  draftUnpaidReachoutStages,
  draftUnpaidExperimentEnabled,
  draftUnpaidHoldoutPercent,
  onToggleUnpaidReachoutEnabled,
  onDraftUnpaidReachoutStagesChange,
  onDraftUnpaidExperimentEnabledChange,
  onDraftUnpaidHoldoutPercentChange,
  draftReviewOptimizationEnabled,
  draftBadReviewReachoutEnabled,
  draftBadReviewReachoutMode,
  draftBadReviewReachoutStars,
  draftBadReviewReachoutRecentDays,
  draftBadReviewReachoutMaxAttempts,
  savingReviewOptimizationSettings,
  onToggleReviewOptimizationEnabled,
  onToggleBadReviewReachoutEnabled,
  onDraftBadReviewReachoutModeChange,
  onDraftBadReviewReachoutStarsChange,
  onDraftBadReviewReachoutRecentDaysChange,
  onDraftBadReviewReachoutMaxAttemptsChange,
  onSaveReviewOptimizationSettings,
  savingEscalation,
  draftEscalationChannel,
  draftEscalationRecipient,
  escalationChannelSelectOptions,
  escalationRecipientOptions,
  onDraftEscalationChannelChange,
  onEscalationRecipientChange,
  myDeviceId,
  togglingBindShopId,
  onBindDevice,
  onUnbindDevice,
  selectedAffiliateRunProfileId,
  selectedAffiliateRunProfile,
  savingAffiliateRunProfile,
  onAffiliateRunProfileChange,
  editAffiliateBusinessPrompt,
  onEditAffiliateBusinessPrompt,
  editAffiliateMinExpectedSalesUnits,
  onEditAffiliateMinExpectedSalesUnits,
  onCommitAffiliateMinExpectedSalesUnits,
  savingAffiliateSettings,
  onSaveAffiliateBusinessPrompt,
  onSaveAffiliateDailyCreatorOutreachLimit,
  onSaveAffiliateSamplePerformanceFollowUp,
  togglingAffiliateBindShopId,
  onBindAffiliateDevice,
  onUnbindAffiliateDevice,
}: ShopDrawerProps) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const shop = shopId ? (entityStore.shops.find((item) => item.id === shopId) ?? null) : null;
  const shopAlias = shop?.alias?.trim() ?? "";
  const shopLabel = shopDisplayLabel(shop);
  const customerServiceEntitlement = shop
    ? (entityStore.billingOverview?.shops.find((item) => item.shopId === shop.id)
        ?.customerService ?? null)
    : null;
  const adsReadinessIndexComputed = useMemo(
    () =>
      computed(() =>
        createAdsReadinessIndex(entityStore.adsAdvertisers, entityStore.adsStoreBindings),
      ),
    [entityStore],
  );
  const showOverviewAds = Boolean(isOpen && shop && activeTab === "overview");
  const adsIndex = showOverviewAds ? adsReadinessIndexComputed.get() : null;
  const adsReadiness = shop && adsIndex ? adsIndex.resolveShopReadiness(shop) : null;
  const shopAdsAccounts =
    adsReadiness && adsIndex ? adsIndex.resolveShopAccounts(adsReadiness.bindings) : [];
  const currentGmvMaxAccount = shopAdsAccounts.find(
    ({ access }) => access.advertiserId === adsReadiness?.exclusiveAuthorizedAdvertiserId,
  );
  const hasGmvMaxAvailableAccount = shopAdsAccounts.some(({ access }) => access.isGmvMaxAvailable);
  const workspaceSections = !shop
    ? []
    : activeTab === "overview"
      ? [
          {
            id: workspaceSectionId(activeTab, "shop-info"),
            label: t("ecommerce.shopDrawer.overview.shopInfo"),
          },
          {
            id: workspaceSectionId(activeTab, "ads"),
            label: t("ecommerce.shopDrawer.overview.adsReadiness"),
          },
          {
            id: workspaceSectionId(activeTab, "tokens"),
            label: t("ecommerce.shopDrawer.overview.tokenExpiry"),
          },
          {
            id: workspaceSectionId(activeTab, "services"),
            label: t("ecommerce.shopDrawer.overview.services"),
          },
        ]
      : activeTab === "aiCustomerService"
        ? [
            {
              id: workspaceSectionId(activeTab, "service"),
              label: t("ecommerce.shopDrawer.aiCS.serviceStatus"),
            },
            {
              id: workspaceSectionId(activeTab, "device"),
              label: t("ecommerce.shopDrawer.aiCS.csBindDevice"),
            },
            {
              id: workspaceSectionId(activeTab, "run-profile"),
              label: t("ecommerce.shopDrawer.aiCS.runProfile"),
            },
            {
              id: workspaceSectionId(activeTab, "reminders"),
              label: t("ecommerce.shopDrawer.aiCS.reminders"),
            },
            ...(SHOW_REVIEW_MANAGEMENT_SETTINGS
              ? [
                  {
                    id: workspaceSectionId(activeTab, "review-management"),
                    label: t("ecommerce.shopDrawer.aiCS.reviewManagement"),
                  },
                ]
              : []),
            {
              id: workspaceSectionId(activeTab, "escalation"),
              label: t("tiktokShops.detail.escalationRouting"),
            },
            {
              id: workspaceSectionId(activeTab, "prompt"),
              label: t("ecommerce.shopDrawer.aiCS.businessPrompt"),
            },
          ]
        : activeTab === "warehouseMapping" && warehouseMappingAvailable
          ? [
              {
                id: workspaceSectionId(activeTab, "warehouses"),
                label: t("ecommerce.inventory.shopWarehouses"),
              },
            ]
          : activeTab === "affiliateManagement"
            ? [
                {
                  id: workspaceSectionId(activeTab, "service"),
                  label: t("ecommerce.shopDrawer.affiliate.serviceStatus"),
                },
                {
                  id: workspaceSectionId(activeTab, "whatsapp"),
                  label: t("ecommerce.affiliateWorkspace.whatsapp.nav", {
                    defaultValue: "WhatsApp",
                  }),
                },
                {
                  id: workspaceSectionId(activeTab, "email"),
                  label: t("ecommerce.affiliateWorkspace.email.nav", { defaultValue: "Outlook" }),
                },
                {
                  id: workspaceSectionId(activeTab, "run-profile"),
                  label: t("ecommerce.shopDrawer.affiliate.runProfile"),
                },
                {
                  id: workspaceSectionId(activeTab, "model"),
                  label: t("ecommerce.shopDrawer.affiliate.modelScopeDiagnostics"),
                },
                {
                  id: workspaceSectionId(activeTab, "thresholds"),
                  label: t("ecommerce.shopDrawer.affiliate.decisionThresholds"),
                },
                {
                  id: workspaceSectionId(activeTab, "performance-follow-up"),
                  label: t("ecommerce.shopDrawer.affiliate.performanceFollowUp"),
                },
                {
                  id: workspaceSectionId(activeTab, "policies"),
                  label: t("ecommerce.affiliateWorkspace.policies.title"),
                },
                {
                  id: workspaceSectionId(activeTab, "prompt"),
                  label: t("ecommerce.shopDrawer.affiliate.businessPrompt"),
                },
              ]
            : [];
  const firstWorkspaceSectionId = workspaceSections[0]?.id ?? "";
  const [activeWorkspaceSection, setActiveWorkspaceSection] = useState("");
  const [adsAccountsExpanded, setAdsAccountsExpanded] = useState(false);

  useEffect(() => {
    setActiveWorkspaceSection(firstWorkspaceSectionId);
  }, [firstWorkspaceSectionId]);

  const activeShopId = shop?.id ?? null;
  useEffect(() => {
    if (!isOpen || !activeShopId) return;
    void entityStore.ensureAdsLoaded?.().catch(() => {});
  }, [activeShopId, entityStore, isOpen]);

  useEffect(() => {
    setAdsAccountsExpanded(false);
  }, [shopId]);

  const handleWorkspaceSectionClick = (sectionId: string) => {
    setActiveWorkspaceSection(sectionId);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <TkModal
      isOpen={isOpen}
      onClose={onClose}
      title={t("ecommerce.shopDrawer.title", {
        defaultValue: shopAlias || shop?.shopName || "Shop",
      })}
      ariaLabel={t("ecommerce.shopDrawer.title", {
        defaultValue: shopAlias || shop?.shopName || "Shop",
      })}
      hideHeader
      padding="none"
      maxWidth={1680}
      className="drawer-panel"
      data-tutorial-id="shops-drawer"
    >
      <div className="drawer-header">
        <div className="drawer-header-left">
          <span className="drawer-header-icon">
            <ShopIcon size={20} />
          </span>
          <div className="drawer-header-info">
            <div className="drawer-header-identity">
              <TkPrivate as="h3" className="drawer-header-title" sensitive={shopLabel.sensitive}>
                {shopLabel.text}
              </TkPrivate>
              {shopAlias && shop?.shopName && (
                <TkPrivate className="drawer-header-shop-name" title={shop.shopName}>
                  {shop.shopName}
                </TkPrivate>
              )}
            </div>
            {shop && (
              <TkBadge tone={getAuthStatusBadgeTone(shop.authStatus)}>
                {t(`tiktokShops.authStatus_${shop.authStatus}`)}
              </TkBadge>
            )}
          </div>
        </div>
        {shop && (
          <TkTabs
            className="drawer-tab-bar-header"
            scrollable
            data-tutorial-id="shops-drawer-tabs"
            idPrefix="shop-drawer"
            label={t("ecommerce.shopDrawer.title", { defaultValue: shop.shopName })}
            items={[
              { id: "overview", label: t("ecommerce.shopDrawer.tabs.overview") },
              {
                id: "aiCustomerService",
                label: t("ecommerce.shopDrawer.tabs.aiCustomerService"),
              },
              ...(warehouseMappingAvailable
                ? [
                    {
                      id: "warehouseMapping",
                      label: t("ecommerce.inventory.shopMappings"),
                    },
                  ]
                : []),
              {
                id: "affiliateManagement",
                label: t("ecommerce.shopDrawer.tabs.affiliateManagement"),
              },
            ]}
            value={activeTab}
            onChange={(value) => onTabChange(value as DrawerTab)}
          />
        )}
        <TkIconButton
          label={t("common.close")}
          variant="ghost"
          data-tutorial-id="shops-drawer-close"
          onClick={onClose}
        >
          <CloseIcon size={18} />
        </TkIconButton>
      </div>

      {shop && (
        <div className="drawer-body">
          {upgradePrompt && (
            <div className="info-box info-box-blue">{t("ecommerce.upgradeRequired")}</div>
          )}
          <div className="shop-workspace-shell">
            <aside
              className="shop-workspace-side-menu"
              data-tutorial-id="shops-drawer-navigation"
              aria-label={t("ecommerce.shopDrawer.tabs.overview")}
            >
              {workspaceSections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  className={`shop-workspace-side-menu-item${activeWorkspaceSection === section.id ? " shop-workspace-side-menu-item-active" : ""}`}
                  onClick={() => handleWorkspaceSectionClick(section.id)}
                >
                  {section.label}
                </button>
              ))}
            </aside>

            <div className="shop-workspace-main">
              {/* Tab: Overview */}
              {activeTab === "overview" && (
                <div className="shop-detail-section">
                  <section
                    id={workspaceSectionId("overview", "shop-info")}
                    className="shop-workspace-section"
                  >
                    <div className="drawer-section-label">
                      {t("ecommerce.shopDrawer.overview.shopInfo")}
                    </div>
                    <div className="shop-info-card">
                      <div className="shop-info-row">
                        <span className="shop-info-label">{t("ecommerce.table.headers.name")}</span>
                        <TkPrivate className="shop-info-value">{shop.shopName}</TkPrivate>
                      </div>
                      <div className="shop-info-row">
                        <span className="shop-info-label">
                          {t("ecommerce.table.headers.region")}
                        </span>
                        <span className="shop-info-value">
                          {formatShopRegionLabel(shop.region, t)}
                        </span>
                      </div>
                      <div className="shop-info-row">
                        <span className="shop-info-label">
                          {t("ecommerce.table.headers.platform")}
                        </span>
                        <span className="shop-info-value">
                          {t(`ecommerce.platform.${shop.platform}`, {
                            defaultValue: shop.platform,
                          })}
                        </span>
                      </div>
                      <div className="shop-info-row">
                        <span className="shop-info-label">
                          {t("ecommerce.table.headers.authStatus")}
                        </span>
                        <TkBadge tone={getAuthStatusBadgeTone(shop.authStatus)}>
                          {t(`tiktokShops.authStatus_${shop.authStatus}`)}
                        </TkBadge>
                      </div>
                    </div>
                  </section>

                  <section
                    id={workspaceSectionId("overview", "ads")}
                    className="shop-workspace-section"
                  >
                    <div className="drawer-section-label">
                      {t("ecommerce.shopDrawer.overview.adsReadiness")}
                    </div>
                    <div className="shop-info-card">
                      <div className="shop-info-row">
                        <span className="shop-info-label">
                          {t("ecommerce.table.headers.adsStatus")}
                        </span>
                        <span className="shop-info-value">
                          {adsReadiness && (
                            <TkBadge tone={readinessBadgeTone(adsReadiness.status)}>
                              {t(`ecommerce.shopAdsStatus.${adsReadiness.status}`)}
                            </TkBadge>
                          )}
                        </span>
                      </div>
                      <div className="shop-info-row shop-ads-accounts-row">
                        <span className="shop-info-label">
                          {t("adsManagement.shopColumns.advertiser")}
                        </span>
                        <div className="shop-info-value shop-ads-accounts-value">
                          {shopAdsAccounts.length > ADS_ACCOUNT_COLLAPSE_THRESHOLD && (
                            <button
                              type="button"
                              className="shop-ads-accounts-toggle"
                              aria-expanded={adsAccountsExpanded}
                              aria-controls={`shop-ads-accounts-${shop.id}`}
                              onClick={() => setAdsAccountsExpanded((expanded) => !expanded)}
                            >
                              <span className="shop-ads-accounts-count">
                                {shopAdsAccounts.length}
                              </span>
                              <span>
                                {adsAccountsExpanded
                                  ? t("chat.collapseMessage")
                                  : t("chat.expandMessage")}
                              </span>
                              <ChevronRightIcon size={14} />
                            </button>
                          )}
                          {shopAdsAccounts.length === 0 ? (
                            "-"
                          ) : shopAdsAccounts.length <= ADS_ACCOUNT_COLLAPSE_THRESHOLD ||
                            adsAccountsExpanded ? (
                            <div
                              id={`shop-ads-accounts-${shop.id}`}
                              className="ads-coverage-account-list shop-ads-account-list"
                            >
                              {shopAdsAccounts.map(({ access, advertiser }) => (
                                <span className="ads-coverage-account" key={access.id}>
                                  <span>{advertiser?.advertiserName || access.advertiserId}</span>
                                  <span className="td-muted td-code">{access.advertiserId}</span>
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      </div>
                      <div className="shop-info-row">
                        <span className="shop-info-label">
                          {t("adsManagement.shopColumns.gmvMax")}
                        </span>
                        <span className="shop-info-value">
                          {currentGmvMaxAccount ? (
                            <>
                              <span>
                                {currentGmvMaxAccount.advertiser?.advertiserName ||
                                  currentGmvMaxAccount.access.advertiserId}
                              </span>
                              <span className="td-code">
                                {currentGmvMaxAccount.access.advertiserId}
                              </span>
                            </>
                          ) : hasGmvMaxAvailableAccount ? (
                            t("adsManagement.currentGmvMaxUnknown")
                          ) : (
                            "-"
                          )}
                        </span>
                      </div>
                      <div className="shop-info-card-hint">
                        {adsReadiness && t(`ecommerce.shopAdsStatus.hint_${adsReadiness.status}`)}
                      </div>
                      <div className="shop-info-card-actions">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={navigateToAdsManagement}
                        >
                          {t("ecommerce.table.manageAds")}
                        </button>
                      </div>
                    </div>
                  </section>

                  <section
                    id={workspaceSectionId("overview", "tokens")}
                    className="shop-workspace-section"
                  >
                    <div className="drawer-section-label">
                      {t("ecommerce.shopDrawer.overview.tokenExpiry")}
                    </div>
                    <div className="shop-info-card">
                      <div className="shop-info-row">
                        <span className="shop-info-label">
                          {t("tiktokShops.detail.accessTokenExpiry")}
                        </span>
                        <span
                          className={`shop-info-value${shop.accessTokenExpiresAt && new Date(shop.accessTokenExpiresAt).getTime() < Date.now() ? " shop-info-value-danger" : ""}`}
                        >
                          {formatLocalizedDateTime(shop.accessTokenExpiresAt, i18n.language)}
                        </span>
                      </div>
                      <div className="shop-info-row">
                        <span className="shop-info-label">
                          {t("tiktokShops.detail.refreshTokenExpiry")}
                        </span>
                        <span
                          className={`shop-info-value${shop.refreshTokenExpiresAt && new Date(shop.refreshTokenExpiresAt).getTime() < Date.now() ? " shop-info-value-danger" : ""}`}
                        >
                          {formatLocalizedDateTime(shop.refreshTokenExpiresAt, i18n.language)}
                        </span>
                      </div>
                    </div>
                  </section>

                  <section
                    id={workspaceSectionId("overview", "services")}
                    className="shop-workspace-section"
                  >
                    <div className="drawer-section-label">
                      {t("ecommerce.shopDrawer.overview.services")}
                    </div>
                    <div className="shop-info-card">
                      <div className="shop-info-row">
                        <span className="shop-info-label">
                          {t("ecommerce.shopAi.customerService")}
                        </span>
                        <span className="shop-info-value">
                          <ShopAiStateBadge
                            kind="customerService"
                            enabled={shop.services?.customerService?.enabled ?? false}
                          />
                        </span>
                      </div>
                      <div className="shop-info-card-hint">
                        {t("ecommerce.shopAi.customerServiceHint")}
                        {(!customerServiceEntitlement?.allowed ||
                          isAccountServiceEntitlement(customerServiceEntitlement)) && (
                          <CustomerServiceBillingCta
                            shopId={shop.id}
                            shopName={shopLabel.text}
                            shopNameSensitive={shopLabel.sensitive}
                            entitlement={customerServiceEntitlement}
                            variant="inline"
                          />
                        )}
                      </div>
                    </div>

                    <div className="shop-info-card">
                      <div className="shop-info-row">
                        <span className="shop-info-label">{t("ecommerce.shopAi.affiliate")}</span>
                        <span className="shop-info-value">
                          <ShopAiStateBadge
                            kind="affiliate"
                            enabled={shop.services?.affiliateService?.enabled ?? false}
                          />
                        </span>
                      </div>
                      <div className="shop-info-card-hint">
                        {t("ecommerce.shopAi.affiliateHint")}
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {/* Tab: AI Customer Service */}
              {activeTab === "aiCustomerService" && (
                <AiCustomerServiceTab
                  shop={shop}
                  editBusinessPrompt={editBusinessPrompt}
                  onEditBusinessPrompt={onEditBusinessPrompt}
                  savingSettings={savingSettings}
                  onSaveBusinessPrompt={onSaveBusinessPrompt}
                  selectedRunProfileId={selectedRunProfileId}
                  runProfileOptions={runProfileOptions}
                  selectedRunProfile={selectedRunProfile}
                  savingRunProfile={savingRunProfile}
                  onRunProfileChange={onRunProfileChange}
                  draftUnpaidReachoutEnabled={draftUnpaidReachoutEnabled}
                  draftUnpaidReachoutStages={draftUnpaidReachoutStages}
                  draftUnpaidExperimentEnabled={draftUnpaidExperimentEnabled}
                  draftUnpaidHoldoutPercent={draftUnpaidHoldoutPercent}
                  onToggleUnpaidReachoutEnabled={onToggleUnpaidReachoutEnabled}
                  onDraftUnpaidReachoutStagesChange={onDraftUnpaidReachoutStagesChange}
                  onDraftUnpaidExperimentEnabledChange={onDraftUnpaidExperimentEnabledChange}
                  onDraftUnpaidHoldoutPercentChange={onDraftUnpaidHoldoutPercentChange}
                  draftReviewOptimizationEnabled={draftReviewOptimizationEnabled}
                  draftBadReviewReachoutEnabled={draftBadReviewReachoutEnabled}
                  draftBadReviewReachoutMode={draftBadReviewReachoutMode}
                  draftBadReviewReachoutStars={draftBadReviewReachoutStars}
                  draftBadReviewReachoutRecentDays={draftBadReviewReachoutRecentDays}
                  draftBadReviewReachoutMaxAttempts={draftBadReviewReachoutMaxAttempts}
                  savingReviewOptimizationSettings={savingReviewOptimizationSettings}
                  onToggleReviewOptimizationEnabled={onToggleReviewOptimizationEnabled}
                  onToggleBadReviewReachoutEnabled={onToggleBadReviewReachoutEnabled}
                  onDraftBadReviewReachoutModeChange={onDraftBadReviewReachoutModeChange}
                  onDraftBadReviewReachoutStarsChange={onDraftBadReviewReachoutStarsChange}
                  onDraftBadReviewReachoutRecentDaysChange={
                    onDraftBadReviewReachoutRecentDaysChange
                  }
                  onDraftBadReviewReachoutMaxAttemptsChange={
                    onDraftBadReviewReachoutMaxAttemptsChange
                  }
                  onSaveReviewOptimizationSettings={onSaveReviewOptimizationSettings}
                  savingEscalation={savingEscalation}
                  draftEscalationChannel={draftEscalationChannel}
                  draftEscalationRecipient={draftEscalationRecipient}
                  escalationChannelSelectOptions={escalationChannelSelectOptions}
                  escalationRecipientOptions={escalationRecipientOptions}
                  onDraftEscalationChannelChange={onDraftEscalationChannelChange}
                  onEscalationRecipientChange={onEscalationRecipientChange}
                  myDeviceId={myDeviceId}
                  togglingBindShopId={togglingBindShopId}
                  onBindDevice={onBindDevice}
                  onUnbindDevice={onUnbindDevice}
                />
              )}

              {activeTab === "warehouseMapping" && warehouseMappingAvailable && (
                <InventoryManagementTab shop={shop} />
              )}

              {activeTab === "affiliateManagement" && (
                <AffiliateManagementTab
                  shop={shop}
                  selectedRunProfileId={selectedAffiliateRunProfileId}
                  runProfileOptions={runProfileOptions}
                  selectedRunProfile={selectedAffiliateRunProfile}
                  savingRunProfile={savingAffiliateRunProfile}
                  onRunProfileChange={onAffiliateRunProfileChange}
                  editBusinessPrompt={editAffiliateBusinessPrompt}
                  onEditBusinessPrompt={onEditAffiliateBusinessPrompt}
                  editMinExpectedSalesUnits={editAffiliateMinExpectedSalesUnits}
                  onEditMinExpectedSalesUnits={onEditAffiliateMinExpectedSalesUnits}
                  onCommitMinExpectedSalesUnits={onCommitAffiliateMinExpectedSalesUnits}
                  savingSettings={savingAffiliateSettings}
                  onSaveBusinessPrompt={onSaveAffiliateBusinessPrompt}
                  onSaveDailyCreatorOutreachLimit={onSaveAffiliateDailyCreatorOutreachLimit}
                  onSaveSamplePerformanceFollowUp={onSaveAffiliateSamplePerformanceFollowUp}
                  myDeviceId={myDeviceId}
                  togglingBindShopId={togglingAffiliateBindShopId}
                  onBindDevice={onBindAffiliateDevice}
                  onUnbindDevice={onUnbindAffiliateDevice}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </TkModal>
  );
});
