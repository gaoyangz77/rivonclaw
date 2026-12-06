import { Fragment, memo, useDeferredValue, useMemo, useState } from "react";
import { computed } from "mobx";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkButton,
  TkEmptyState,
  TkField,
  TkFilterBar,
  TkLoadingState,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSegmented,
  TkTableFrame,
  TkText,
  type TkBadgeTone,
} from "../../../../components/design-system/index.js";
import { AdsIcon, ChevronRightIcon } from "../../../../components/icons.js";
import { formatLocalizedDateTime } from "../../../../lib/format-datetime.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import { filterBarLabels } from "../../../../lib/pattern-labels.js";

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
  loading?: boolean;
  oauthLoading: boolean;
  oauthWaiting: boolean;
  /** The plan does not include the ads feature: connecting would be refused. */
  connectLocked?: boolean;
  onConnectBusiness: () => void;
  onRequestDisconnect: (advertiserId: string) => void;
}

export const AdvertiserAccountsPanel = memo(
  observer(function AdvertiserAccountsPanel({
    loading = false,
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
          advertisers: attention,
        },
        {
          id: "authorized",
          label: t("adsManagement.authorizedAdvertisers"),
          advertisers: authorized,
        },
        {
          id: "disconnected",
          label: t("adsManagement.authStatus.DISCONNECTED", { defaultValue: "Disconnected" }),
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
        data-tutorial-id="ads-accounts"
      >
        <TkPanelHeader
          headingLevel={2}
          title={
            <>
              {t("adsManagement.advertiserTableTitle")}{" "}
              <TkText tone="muted">{advertiserEntries.length}</TkText>
            </>
          }
          description={t("adsManagement.advertiserTableSubtitle")}
          actions={
            advertiserEntries.length > 0 ? (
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
            ) : null
          }
        />

        {advertiserEntries.length > 0 ? (
          <TkFilterBar
            label={filterBarLabels(t).label}
            data-tutorial-id="ads-account-filters"
            search={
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
            }
          />
        ) : null}

        {loading && advertiserEntries.length === 0 ? (
          <TkPanelBody>
            <TkLoadingState size="inline" label={t("common.loading")} />
          </TkPanelBody>
        ) : advertiserEntries.length === 0 ? (
          <TkPanelBody>
            <TkEmptyState
              headingLevel={3}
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
              headingLevel={3}
              title={t("adsManagement.noMatchingResults", {
                defaultValue: "No matching results.",
              })}
            />
          </TkPanelBody>
        ) : (
          <TkTableFrame
            variant="embedded"
            compact
            busy={loading}
            className="ads-compact-table-wrap"
          >
            <table className="ads-advertiser-table ads-compact-table">
              <thead>
                <tr>
                  <th className="ads-advertiser-col-name">{t("adsManagement.columns.name")}</th>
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
                      <tr className="ads-group-row">
                        <td colSpan={4}>
                          <button
                            type="button"
                            className="ads-group-toggle"
                            aria-expanded={expanded}
                            onClick={() => toggleAdvertiserGroup(group.id)}
                          >
                            <ChevronRightIcon
                              className={expanded ? "ads-chevron-open" : undefined}
                            />
                            <strong>{group.label}</strong>
                            <TkBadge tone="neutral">{group.advertisers.length}</TkBadge>
                          </button>
                        </td>
                      </tr>
                      {expanded &&
                        visibleAdvertisers.map((advertiser) => (
                          <tr key={advertiser.id}>
                            <td>
                              <div
                                className="tk-v1-table-record-name"
                                title={advertiser.advertiserName || advertiser.advertiserId}
                              >
                                {advertiser.advertiserName || advertiser.advertiserId}
                              </div>
                              <TkText as="div" tone="muted" size="supporting" className="ads-inline-meta">
                                <span>{advertiser.advertiserId}</span>
                                <span title={advertiser.advertiserRole || undefined}>
                                  {advertiser.advertiserRole || "-"}
                                </span>
                                <span>{advertiser.currency || "-"}</span>
                                <span>{advertiser.platform}</span>
                              </TkText>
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
                                  <TkText as="div" tone="muted" size="supporting">
                                    {t(`adsManagement.syncIssue.${advertiser.syncIssueCode}`, {
                                      defaultValue: advertiser.syncIssueCode,
                                    })}
                                  </TkText>
                                ) : null}
                                {(advertiser.syncIssueMessage || advertiser.lastBiSyncError) ? (
                                  <TkText
                                    as="div"
                                    tone="muted"
                                    size="supporting"
                                    className="tk-v1-table-truncate"
                                    title={advertiser.syncIssueMessage || advertiser.lastBiSyncError || undefined}
                                  >
                                    {advertiser.syncIssueMessage || advertiser.lastBiSyncError}
                                  </TkText>
                                ) : null}
                                <TkText as="div" tone="muted" size="supporting" className="ads-sync-health-date">
                                  {t("adsManagement.columns.tokenExpiry")}:{" "}
                                  {formatLocalizedDateTime(
                                    advertiser.accessTokenExpiresAt,
                                    i18n.language,
                                    undefined,
                                    "-",
                                  )}
                                </TkText>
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
