import { Fragment, memo, useDeferredValue, useMemo, useState } from "react";
import { computed } from "mobx";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkButton,
  TkEmptyState,
  TkField,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSegmented,
  TkTableFrame,
  TkToolbar,
  type TkBadgeTone,
} from "../../../../components/design-system/index.js";
import { AdsIcon, ChevronRightIcon } from "../../../../components/icons.js";
import { formatLocalizedDateTime } from "../../../../lib/format-datetime.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";

export const ADS_ADVERTISER_PAGE_SIZE = 50;

type AdvertiserFilter = "all" | "attention" | "authorized";

interface AdvertiserRowEntry {
  id: string;
  advertiserId: string;
  advertiserName: string | null;
  advertiserRole: string | null;
  currency: string | null;
  platform: string;
  authStatus: string;
  accessTokenExpiresAt: string | null;
  syncHealthStatus: string;
  syncIssueCode: string | null;
  syncIssueMessage: string | null;
  lastBiSyncError: string | null;
  needsAttention: boolean;
  searchText: string;
}

interface AdvertiserViewGroup {
  id: "attention" | "authorized" | "disconnected";
  label: string;
  tone: "warning" | "healthy" | "neutral";
  advertisers: AdvertiserRowEntry[];
}

function authStatusTone(status?: string | null): TkBadgeTone {
  if (status === "AUTHORIZED") return "success";
  if (status === "TOKEN_EXPIRED" || status === "REVOKED") return "danger";
  return "neutral";
}

function syncHealthTone(status?: string | null, issueCode?: string | null): TkBadgeTone {
  if (status === "FAILED" && issueCode === "PERMISSION_DENIED") return "warning";
  if (status === "FAILED") return "danger";
  return "success";
}

export interface AdvertiserAccountsPanelProps {
  oauthLoading: boolean;
  oauthWaiting: boolean;
  /** The plan does not include the ads feature: connecting would be refused. */
  connectLocked?: boolean;
  onConnectBusiness: () => void;
  onRequestDisconnect: (advertiserId: string) => void;
}

export const AdvertiserAccountsPanel = memo(
  observer(function AdvertiserAccountsPanel({
    oauthLoading,
    oauthWaiting,
    connectLocked = false,
    onConnectBusiness,
    onRequestDisconnect,
  }: AdvertiserAccountsPanelProps) {
    const { t, i18n } = useTranslation();
    const entityStore = useEntityStore();

    const [advertiserFilter, setAdvertiserFilter] = useState<AdvertiserFilter>("all");
    const [advertiserQuery, setAdvertiserQuery] = useState("");
    const deferredAdvertiserQuery = useDeferredValue(advertiserQuery);
    const [expandedAdvertiserGroups, setExpandedAdvertiserGroups] = useState<
      Record<string, boolean>
    >({
      attention: true,
    });
    const [visibleCountByGroup, setVisibleCountByGroup] = useState<Record<string, number>>({});

    // Track MST observable fields inside MobX `computed` so in-place `applySnapshot`/patches
    // produce a new array reference instead of suffering from stale `[entityStore.adsAdvertisers]`.
    const advertiserEntriesComputed = useMemo(
      () =>
        computed<AdvertiserRowEntry[]>(() =>
          entityStore.adsAdvertisers.map((advertiser) => ({
            id: advertiser.id,
            advertiserId: advertiser.advertiserId,
            advertiserName: advertiser.advertiserName,
            advertiserRole: advertiser.advertiserRole,
            currency: advertiser.currency,
            platform: advertiser.platform,
            authStatus: advertiser.auth.status,
            accessTokenExpiresAt: advertiser.auth.accessTokenExpiresAt,
            syncHealthStatus: advertiser.syncHealthStatus,
            syncIssueCode: advertiser.syncIssueCode,
            syncIssueMessage: advertiser.syncIssueMessage,
            lastBiSyncError: advertiser.lastBiSyncError,
            needsAttention:
              advertiser.syncHealthStatus === "FAILED" || advertiser.auth.status !== "AUTHORIZED",
            searchText: [
              advertiser.advertiserName,
              advertiser.advertiserId,
              advertiser.advertiserRole,
              advertiser.currency,
            ]
              .filter(Boolean)
              .join("\n")
              .toLowerCase(),
          })),
        ),
      [entityStore],
    );

    const advertiserEntries = advertiserEntriesComputed.get();

    const filteredAdvertisers = useMemo(() => {
      const query = deferredAdvertiserQuery.trim().toLowerCase();
      return advertiserEntries.filter((advertiser) => {
        if (advertiserFilter === "attention" && !advertiser.needsAttention) return false;
        if (advertiserFilter === "authorized" && advertiser.authStatus !== "AUTHORIZED") {
          return false;
        }
        if (!query) return true;
        return advertiser.searchText.includes(query);
      });
    }, [advertiserEntries, advertiserFilter, deferredAdvertiserQuery]);

    const advertiserGroups = useMemo<AdvertiserViewGroup[]>(() => {
      const attention: AdvertiserRowEntry[] = [];
      const authorized: AdvertiserRowEntry[] = [];
      const disconnected: AdvertiserRowEntry[] = [];

      for (const advertiser of filteredAdvertisers) {
        if (advertiser.needsAttention) {
          attention.push(advertiser);
        } else if (advertiser.authStatus === "AUTHORIZED") {
          authorized.push(advertiser);
        } else {
          disconnected.push(advertiser);
        }
      }

      const groups: AdvertiserViewGroup[] = [
        {
          id: "attention",
          label: t("adsManagement.needsAttention"),
          tone: "warning",
          advertisers: attention,
        },
        {
          id: "authorized",
          label: t("adsManagement.authorizedAdvertisers"),
          tone: "healthy",
          advertisers: authorized,
        },
        {
          id: "disconnected",
          label: t("adsManagement.authStatus.DISCONNECTED", { defaultValue: "Disconnected" }),
          tone: "neutral",
          advertisers: disconnected,
        },
      ];
      return groups.filter((group) => group.advertisers.length > 0);
    }, [filteredAdvertisers, t]);

    function toggleAdvertiserGroup(groupId: string) {
      setExpandedAdvertiserGroups((prev) => ({
        ...prev,
        [groupId]: !(prev[groupId] ?? groupId !== "authorized"),
      }));
    }

    function showMoreForGroup(groupId: string) {
      setVisibleCountByGroup((prev) => ({
        ...prev,
        [groupId]: (prev[groupId] ?? ADS_ADVERTISER_PAGE_SIZE) + ADS_ADVERTISER_PAGE_SIZE,
      }));
    }

    return (
      <TkPanel
        as="section"
        padding="none"
        clip
        className="panel-card"
        data-tutorial-id="ads-accounts"
      >
        <TkPanelHeader
          className="ads-panel-header"
          title={t("adsManagement.advertiserTableTitle")}
          description={t("adsManagement.advertiserTableSubtitle")}
          actions={
            advertiserEntries.length > 0 ? (
              <TkToolbar
                variant="open"
                className="ads-section-tools"
                data-tutorial-id="ads-account-filters"
              >
                <TkField
                  type="search"
                  width="lg"
                  label={t("adsManagement.searchPlaceholder", {
                    defaultValue: "Search ad accounts",
                  })}
                  hideLabel
                  value={advertiserQuery}
                  placeholder={t("adsManagement.searchPlaceholder", {
                    defaultValue: "Search ad accounts",
                  })}
                  onChange={(event) => setAdvertiserQuery(event.target.value)}
                />
                <TkSegmented
                  size="sm"
                  items={[
                    { id: "all", label: t("adsManagement.filters.all", { defaultValue: "All" }) },
                    { id: "attention", label: t("adsManagement.needsAttention") },
                    { id: "authorized", label: t("adsManagement.authorizedAdvertisers") },
                  ]}
                  value={advertiserFilter}
                  onChange={(value) => setAdvertiserFilter(value as AdvertiserFilter)}
                  label={t("adsManagement.advertiserTableTitle")}
                />
              </TkToolbar>
            ) : null
          }
        />

        {advertiserEntries.length === 0 ? (
          <TkPanelBody>
            <TkEmptyState
              icon={<AdsIcon />}
              title={t("adsManagement.emptyAdvertisersTitle")}
              description={t("adsManagement.emptyAdvertisersBody")}
              action={
                <TkButton
                  variant="primary"
                  onClick={onConnectBusiness}
                  disabled={oauthLoading || oauthWaiting || connectLocked}
                >
                  {oauthLoading ? t("common.loading") : t("adsManagement.connectBusiness")}
                </TkButton>
              }
            />
          </TkPanelBody>
        ) : advertiserGroups.length === 0 ? (
          <TkPanelBody>
            <TkEmptyState
              title={t("adsManagement.noMatchingResults", {
                defaultValue: "No matching results.",
              })}
            />
          </TkPanelBody>
        ) : (
          <TkTableFrame
            variant="embedded"
            compact
            className="table-scroll-wrap ads-compact-table-wrap"
          >
            <table className="ads-advertiser-table ads-compact-table">
              <thead>
                <tr>
                  <th>{t("adsManagement.columns.name")}</th>
                  <th className="tk-v1-table-cell-shrink">{t("adsManagement.columns.status")}</th>
                  <th className="tk-v1-table-cell-shrink">{t("adsManagement.columns.syncHealth")}</th>
                  <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">{t("adsManagement.columns.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {advertiserGroups.map((group) => {
                  const expanded = expandedAdvertiserGroups[group.id] ?? group.id !== "authorized";
                  const visibleLimit = visibleCountByGroup[group.id] ?? ADS_ADVERTISER_PAGE_SIZE;
                  const visibleAdvertisers = expanded
                    ? group.advertisers.slice(0, visibleLimit)
                    : [];
                  const hasMore = expanded && group.advertisers.length > visibleLimit;

                  return (
                    <Fragment key={group.id}>
                      <tr className={`ads-group-row ads-group-row-${group.tone}`}>
                        <td colSpan={4}>
                          <button
                            type="button"
                            className="ads-group-toggle"
                            onClick={() => toggleAdvertiserGroup(group.id)}
                          >
                            <ChevronRightIcon
                              className={expanded ? "ads-chevron-open" : undefined}
                            />
                            <span className="ads-group-title">{group.label}</span>
                            <span className="ads-group-count">{group.advertisers.length}</span>
                          </button>
                        </td>
                      </tr>
                      {expanded &&
                        visibleAdvertisers.map((advertiser) => (
                          <tr className="table-hover-row" key={advertiser.id}>
                            <td
                              title={
                                advertiser.syncIssueMessage ||
                                advertiser.lastBiSyncError ||
                                undefined
                              }
                            >
                              <div className="tk-v1-table-record-name">
                                {advertiser.advertiserName || advertiser.advertiserId}
                              </div>
                              <div className="td-muted ads-inline-meta">
                                <span className="td-code">{advertiser.advertiserId}</span>
                                <span>{advertiser.advertiserRole || "-"}</span>
                                <span>{advertiser.currency || "-"}</span>
                                <span>{advertiser.platform}</span>
                              </div>
                            </td>
                            <td className="tk-v1-table-cell-shrink">
                              <TkBadge tone={authStatusTone(advertiser.authStatus)}>
                                {t(`adsManagement.authStatus.${advertiser.authStatus}`, {
                                  defaultValue: advertiser.authStatus,
                                })}
                              </TkBadge>
                            </td>
                            <td className="tk-v1-table-cell-shrink">
                              <div className="ads-sync-health-cell">
                                <TkBadge
                                  tone={syncHealthTone(
                                    advertiser.syncHealthStatus,
                                    advertiser.syncIssueCode,
                                  )}
                                >
                                  {t(
                                    `adsManagement.syncHealth.${advertiser.syncHealthStatus || "HEALTHY"}`,
                                    {
                                      defaultValue: advertiser.syncHealthStatus || "HEALTHY",
                                    },
                                  )}
                                </TkBadge>
                                {advertiser.syncIssueCode ? (
                                  <div className="td-muted">
                                    {t(`adsManagement.syncIssue.${advertiser.syncIssueCode}`, {
                                      defaultValue: advertiser.syncIssueCode,
                                    })}
                                  </div>
                                ) : null}
                                <div className="td-muted td-date">
                                  {t("adsManagement.columns.tokenExpiry")}:{" "}
                                  {formatLocalizedDateTime(
                                    advertiser.accessTokenExpiresAt,
                                    i18n.language,
                                    undefined,
                                    "-",
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                              <div className="td-actions">
                                <TkButton
                                  variant="danger"
                                  size="sm"
                                  onClick={() => onRequestDisconnect(advertiser.id)}
                                >
                                  {t("adsManagement.disconnect")}
                                </TkButton>
                              </div>
                            </td>
                          </tr>
                        ))}
                      {hasMore ? (
                        <tr className="ads-load-more-row">
                          <td colSpan={4}>
                            <TkButton
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => showMoreForGroup(group.id)}
                            >
                              {`${t("crons.loadMore", { defaultValue: "Load more" })} (${visibleAdvertisers.length}/${group.advertisers.length})`}
                            </TkButton>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </TkTableFrame>
        )}
      </TkPanel>
    );
  }),
);
