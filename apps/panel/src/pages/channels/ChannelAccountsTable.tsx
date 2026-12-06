import { useState, useEffect, useRef, useCallback, Fragment } from "react";
import { getHost } from "../../host/index.js";
import { retryFeishuCallbackSetup, type ChannelAccountSnapshot } from "../../api/index.js";
import { ChevronRightIcon } from "../../components/icons.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useWorkspaceTab } from "../../lib/workspace-tab-context.js";
import {
  TkAlert,
  TkButton,
  TkConfirmDialog as ConfirmDialog,
  TkInteractiveTableRow,
  TkPanel,
  TkPanelHeader,
  TkTableFrame,
  TkTooltip,
} from "../../components/design-system/index.js";
import { StatusBadge, resolveDisplayedRunningStatus, type AccountEntry } from "./channel-defs.jsx";

/** Show last 3 chars of an ID with a copy-to-clipboard button. */
function TruncatedId({ value, t }: { value: string; t: (key: string) => string }) {
  const [copied, setCopied] = useState(false);
  const suffix = value.length > 3 ? `...${value.slice(-3)}` : value;

  const handleCopy = useCallback(() => {
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {});
  }, [value]);

  return (
    <span className="id-truncated">
      <code>{suffix}</code>
      <button
        className={`id-copy-btn${copied ? " copied" : ""}`}
        onClick={handleCopy}
        title={value}
      >
        {copied ? t("pairing.copied") : "⧉"}
      </button>
    </span>
  );
}

function AccountWarning({ tooltip, actionUrl }: { tooltip: string; actionUrl?: string | null }) {
  return (
    <TkTooltip
      label={tooltip}
      trigger={(props) => (
        <button
          {...props}
          type="button"
          className={`wechat-activation-warning${actionUrl ? " wechat-activation-warning-action" : ""}`}
          aria-label={tooltip}
          onClick={(event) => {
            props.onClick?.(event);
            event.stopPropagation();
            if (actionUrl) window.open(actionUrl, "_blank", "noopener,noreferrer");
          }}
        >
          !
        </button>
      )}
    />
  );
}

type RecipientSnapshot = NonNullable<ChannelAccountSnapshot["recipients"]>;

interface RecipientUiState {
  loading: boolean;
  error: string | null;
}

export function ChannelAccountsTable({
  allAccounts,
  deletingKey,
  t,
  i18nLang,
  onEdit,
  onDelete,
}: {
  allAccounts: AccountEntry[];
  deletingKey: string | null;
  t: (key: string, opts?: Record<string, unknown>) => string;
  i18nLang: string;
  onEdit: (channelId: string, account: ChannelAccountSnapshot) => void;
  onDelete: (channelId: string, accountId: string) => void;
}) {
  const entityStore = useEntityStore();
  const workspaceTab = useWorkspaceTab();
  const [expandedAccounts, setExpandedAccounts] = useState<Set<string>>(new Set());
  const [recipientUiState, setRecipientUiState] = useState<Record<string, RecipientUiState>>({});
  const [recipientData, setRecipientData] = useState<Record<string, RecipientSnapshot>>({});
  const [processing, setProcessing] = useState<string | null>(null);
  const [permissionOpened, setPermissionOpened] = useState<Set<string>>(new Set());
  const [permissionVerifying, setPermissionVerifying] = useState<string | null>(null);
  const [removeConfirm, setRemoveConfirm] = useState<{
    compositeKey: string;
    channelId: string;
    accountId?: string;
    entry: string;
  } | null>(null);

  // Track in-flight label saves to show subtle feedback
  const savingLabelsRef = useRef<Set<string>>(new Set());

  function normalizeRecipients(account: ChannelAccountSnapshot): RecipientSnapshot {
    const recipients = account.recipients;
    return {
      allowlist: recipients?.allowlist ?? [],
      labels: recipients?.labels ?? {},
      owners: recipients?.owners ?? {},
      pairingRequests: recipients?.pairingRequests ?? [],
    };
  }

  // Background refresh: Desktop channelManager updates account.recipients in MST;
  // Panel only keeps loading/error state.
  async function refreshRecipientData(channelId: string, accountId: string) {
    const compositeKey = `${channelId}:${accountId}`;
    try {
      const [result, requests] = await Promise.all([
        entityStore.channelManager.getAllowlist(channelId, accountId),
        entityStore.channelManager.getPairingRequests(channelId, accountId),
      ]);
      setRecipientData((prev) => ({
        ...prev,
        [compositeKey]: {
          allowlist: result.allowlist,
          labels: result.labels,
          owners: result.owners ?? {},
          pairingRequests: requests,
        },
      }));
      setRecipientUiState((prev) => ({ ...prev, [compositeKey]: { loading: false, error: null } }));
    } catch {
      // Silently ignore background refresh errors to avoid disrupting the UI
    }
  }

  // Listen for SSE recipient-added events to refresh expanded accounts in real-time.
  // The event is emitted by two desktop paths:
  //   1. pairing-notifier (Telegram/Feishu pairing file watcher)
  //   2. gateway event-dispatcher (rivonclaw.recipient-seen — WeChat etc.)
  useEffect(() => {
    if (!workspaceTab.active || expandedAccounts.size === 0) return;

    const unsubscribe = getHost().events.subscribe("recipient-added", (raw) => {
      const { channelId, accountId } = raw as { channelId: string; accountId?: string };
      // Find expanded composite keys matching this channelId/accountId and refresh each.
      // Older events do not carry accountId, so fall back to channel-wide refresh.
      for (const key of expandedAccounts) {
        const [keyChannelId, keyAccountId] = key.split(":", 2);
        if (keyChannelId === channelId && (!accountId || keyAccountId === accountId)) {
          refreshRecipientData(channelId, keyAccountId);
        }
      }
    });

    return () => unsubscribe();
  }, [expandedAccounts, workspaceTab.active]);

  useEffect(() => {
    if (!workspaceTab.active || expandedAccounts.size === 0) return;

    let cancelled = false;
    async function poll() {
      for (const key of expandedAccounts) {
        if (cancelled) return;
        const [channelId, accountId] = key.split(":", 2);
        if (channelId && accountId) {
          await refreshRecipientData(channelId, accountId);
        }
      }
    }

    const timer = setInterval(poll, 5_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [expandedAccounts, workspaceTab.active]);

  async function loadRecipientData(channelId: string, account: ChannelAccountSnapshot) {
    const accountId = account.accountId;
    const compositeKey = `${channelId}:${accountId}`;
    const hasMstRecipients = Boolean(account.recipients);
    setRecipientUiState((prev) => ({
      ...prev,
      [compositeKey]: { loading: !hasMstRecipients, error: null },
    }));

    try {
      const [result, requests] = await Promise.all([
        entityStore.channelManager.getAllowlist(channelId, accountId),
        entityStore.channelManager.getPairingRequests(channelId, accountId),
      ]);
      setRecipientData((prev) => ({
        ...prev,
        [compositeKey]: {
          allowlist: result.allowlist,
          labels: result.labels,
          owners: result.owners ?? {},
          pairingRequests: requests,
        },
      }));
      setRecipientUiState((prev) => ({ ...prev, [compositeKey]: { loading: false, error: null } }));
    } catch (err) {
      setRecipientUiState((prev) => ({
        ...prev,
        [compositeKey]: { loading: false, error: String(err) },
      }));
    }
  }

  function toggleExpand(channelId: string, account: ChannelAccountSnapshot) {
    const accountId = account.accountId;
    const compositeKey = `${channelId}:${accountId}`;
    setExpandedAccounts((prev) => {
      const next = new Set(prev);
      if (next.has(compositeKey)) {
        next.delete(compositeKey);
      } else {
        next.add(compositeKey);
        loadRecipientData(channelId, account);
      }
      return next;
    });
  }

  async function handleApprove(
    compositeKey: string,
    channelId: string,
    accountId: string,
    code: string,
  ) {
    setProcessing(code);
    try {
      await entityStore.channelManager.approvePairing(channelId, code, i18nLang, accountId);
      await refreshRecipientData(channelId, accountId);
    } catch (err) {
      setRecipientUiState((prev) => ({
        ...prev,
        [compositeKey]: { loading: false, error: `${t("pairing.failedToApprove")} ${String(err)}` },
      }));
    } finally {
      setProcessing(null);
    }
  }

  function requestRemove(
    compositeKey: string,
    channelId: string,
    accountId: string,
    entry: string,
  ) {
    setRemoveConfirm({ compositeKey, channelId, accountId, entry });
  }

  async function confirmRemove() {
    if (!removeConfirm) return;
    const { compositeKey, channelId, accountId, entry } = removeConfirm;
    setRemoveConfirm(null);
    setProcessing(entry);

    try {
      await entityStore.channelManager.removeFromAllowlist(channelId, entry, accountId);
    } catch (err) {
      setRecipientUiState((prev) => ({
        ...prev,
        [compositeKey]: { loading: false, error: `${t("pairing.failedToRemove")} ${String(err)}` },
      }));
    } finally {
      setProcessing(null);
    }
  }

  async function handleOwnerToggle(
    compositeKey: string,
    channelId: string,
    accountId: string,
    recipientId: string,
    newValue: boolean,
  ) {
    try {
      await entityStore.channelManager.setRecipientOwner(
        channelId,
        recipientId,
        newValue,
        accountId,
      );
    } catch (err) {
      setRecipientUiState((prev) => ({
        ...prev,
        [compositeKey]: { loading: false, error: String(err) },
      }));
    }
  }

  async function handleLabelBlur(
    compositeKey: string,
    channelId: string,
    accountId: string,
    recipientId: string,
    oldLabel: string,
    newLabel: string,
  ) {
    if (newLabel === oldLabel) return;

    const saveKey = `${compositeKey}:${recipientId}`;
    savingLabelsRef.current.add(saveKey);

    try {
      await entityStore.channelManager.setRecipientLabel(
        channelId,
        recipientId,
        newLabel,
        accountId,
      );
    } catch (err) {
      setRecipientUiState((prev) => ({
        ...prev,
        [compositeKey]: { loading: false, error: String(err) },
      }));
    } finally {
      savingLabelsRef.current.delete(saveKey);
    }
  }

  function formatTimeAgo(timestamp: string): string {
    const now = Date.now();
    const then = Date.parse(timestamp);
    const diffMs = now - then;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return t("pairing.timeJustNow");
    if (diffMins < 60) return t("pairing.timeMinutesAgo", { count: diffMins });

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return t("pairing.timeHoursAgo", { count: diffHours });

    const diffDays = Math.floor(diffHours / 24);
    return t("pairing.timeDaysAgo", { count: diffDays });
  }

  function renderExpandedRow(
    compositeKey: string,
    channelId: string,
    account: ChannelAccountSnapshot,
  ) {
    const accountId = account.accountId;
    const state = recipientUiState[compositeKey] ?? { loading: false, error: null };
    const data = recipientData[compositeKey] ?? normalizeRecipients(account);

    if (state.loading) {
      return (
        <tr className="channel-recipients-row">
          <td className="channel-expand-col"></td>
          <td colSpan={6}>
            <div className="recipients-loading">{t("common.loading")}...</div>
          </td>
        </tr>
      );
    }

    if (state.error) {
      return (
        <tr className="channel-recipients-row">
          <td className="channel-expand-col"></td>
          <td colSpan={6}>
            <TkAlert tone="danger">
              <strong>{t("channels.errorLabel")}</strong> {state.error}
            </TkAlert>
          </td>
        </tr>
      );
    }

    return (
      <tr className="channel-recipients-row">
        <td className="channel-expand-col"></td>
        <td colSpan={6}>
          <div className="recipients-section" data-tutorial-id="channels-recipients">
            {/* Pending Pairing Requests */}
            {data.pairingRequests.length > 0 && (
              <div>
                <h3>
                  {t("pairing.pendingRequests")} ({data.pairingRequests.length})
                </h3>
                <TkTableFrame variant="embedded">
                  <table className="recipients-table">
                    <thead>
                      <tr>
                        <th>{t("pairing.code")}</th>
                        <th>{t("pairing.userId")}</th>
                        <th>{t("pairing.requestedAt")}</th>
                        <th className="text-right">{t("pairing.action")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.pairingRequests.map((request) => (
                        <tr key={request.code}>
                          <td>
                            <code className="td-code">{request.code}</code>
                          </td>
                          <td>{request.id}</td>
                          <td className="td-muted">{formatTimeAgo(request.createdAt)}</td>
                          <td className="text-right">
                            <TkButton
                              variant="primary"
                              size="sm"
                              onClick={() =>
                                handleApprove(compositeKey, channelId, accountId, request.code)
                              }
                              disabled={processing === request.code}
                            >
                              {processing === request.code
                                ? t("pairing.approving")
                                : t("pairing.approve")}
                            </TkButton>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </TkTableFrame>
              </div>
            )}

            {/* Allowlist */}
            <div>
              <h3>
                {t("pairing.currentAllowlist")} ({data.allowlist.length})
              </h3>
              {data.allowlist.length === 0 ? (
                <div className="recipients-empty">{t("pairing.noRecipients")}</div>
              ) : (
                <TkTableFrame variant="embedded">
                  <table className="recipients-table">
                    <thead>
                      <tr>
                        <th>{t("pairing.userId")}</th>
                        <th>{t("pairing.aliasColumn")}</th>
                        <th>{t("pairing.roleColumn")}</th>
                        <th className="text-right">{t("pairing.action")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.allowlist.map((entry) => {
                        const isOwner = data.owners[entry] ?? false;
                        return (
                          <tr key={entry}>
                            <td>
                              <TruncatedId value={entry} t={t} />
                            </td>
                            <td>
                              <input
                                key={`${entry}:${data.labels[entry] || ""}`}
                                className="recipient-label-input"
                                defaultValue={data.labels[entry] || ""}
                                placeholder={t("pairing.labelPlaceholder")}
                                onBlur={(e) =>
                                  handleLabelBlur(
                                    compositeKey,
                                    channelId,
                                    accountId,
                                    entry,
                                    data.labels[entry] || "",
                                    e.target.value.trim(),
                                  )
                                }
                              />
                            </td>
                            <td>
                              <div className="perm-switcher">
                                <button
                                  className={`perm-switcher-btn perm-switcher-btn-left ${isOwner ? "perm-switcher-btn-active" : "perm-switcher-btn-inactive"}`}
                                  onClick={() =>
                                    !isOwner &&
                                    handleOwnerToggle(
                                      compositeKey,
                                      channelId,
                                      accountId,
                                      entry,
                                      true,
                                    )
                                  }
                                >
                                  {t("pairing.ownerBadge")}
                                </button>
                                <button
                                  className={`perm-switcher-btn perm-switcher-btn-right ${!isOwner ? "perm-switcher-btn-active" : "perm-switcher-btn-inactive"}`}
                                  onClick={() =>
                                    isOwner &&
                                    handleOwnerToggle(
                                      compositeKey,
                                      channelId,
                                      accountId,
                                      entry,
                                      false,
                                    )
                                  }
                                >
                                  {t("pairing.nonOwnerBadge")}
                                </button>
                              </div>
                            </td>
                            <td className="text-right">
                              <TkButton
                                variant="danger"
                                size="sm"
                                onClick={() =>
                                  requestRemove(compositeKey, channelId, accountId, entry)
                                }
                                disabled={processing === entry}
                              >
                                {processing === entry ? t("pairing.removing") : t("common.remove")}
                              </TkButton>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </TkTableFrame>
              )}
            </div>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <TkPanel as="section" padding="none" clip className="section-card">
      <TkPanelHeader headingLevel={2} title={t("channels.allAccounts")} />
      <TkTableFrame variant="embedded" className="table-scroll-wrap">
        <table className="channel-table" data-tutorial-id="channels-accounts">
          <thead>
            <tr>
              <th className="channel-expand-col"></th>
              <th>{t("channels.colChannel")}</th>
              <th>{t("channels.colName")}</th>
              <th className="tk-v1-table-cell-shrink">{t("channels.statusConfigured")}</th>
              <th className="tk-v1-table-cell-shrink">{t("channels.statusRunning")}</th>
              <th className="tk-v1-table-cell-shrink">{t("channels.colDmPolicy")}</th>
              <th className="tk-v1-table-cell-shrink">{t("channels.colActions")}</th>
            </tr>
          </thead>
          <tbody>
            {allAccounts.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty-cell">
                  {t("channels.noAccountsConfigured")}
                </td>
              </tr>
            ) : (
              allAccounts.map(({ channelId, channelLabel, account }) => {
                const rowKey = `${channelId}-${account.accountId}`;
                const compositeKey = `${channelId}:${account.accountId}`;
                const isDeleting = deletingKey === rowKey;
                const isExpanded = expandedAccounts.has(compositeKey);
                const canExpand = true;
                const needsWeixinActivation =
                  channelId === "openclaw-weixin" &&
                  (account.contextTokenReady === false ||
                    account.healthy === false ||
                    account.healthState === "send-unavailable" ||
                    account.healthState === "reauth-required");
                const weixinContextTooltip = t("channels.wechatContextTokenNotReadyTooltip");
                const weixinSendUnavailableTooltip = t("channels.wechatSendUnavailableTooltip");
                const weixinActivationTooltip =
                  account.healthState === "send-unavailable"
                    ? account.lastError
                      ? `${weixinSendUnavailableTooltip}\n${account.lastError}`
                      : weixinSendUnavailableTooltip
                    : account.contextTokenReady === false
                      ? account.lastError
                        ? `${weixinContextTooltip}\n${account.lastError}`
                        : weixinContextTooltip
                      : account.lastError
                        ? `${weixinContextTooltip}\n${account.lastError}`
                        : t("channels.wechatOutboundUnknownTooltip", {
                            defaultValue: "WeChat is running, but outbound send health is unknown.",
                          });
                const displayedRunning = resolveDisplayedRunningStatus(channelId, account);
                return (
                  <Fragment key={rowKey}>
                    <TkInteractiveTableRow
                      className={`table-hover-row${isDeleting ? " row-deleting" : ""}${canExpand ? " row-expandable" : ""}`}
                      disabled={isDeleting || !canExpand}
                      onActivate={() => toggleExpand(channelId, account)}
                    >
                      <td className="channel-expand-col">
                        {canExpand && (
                          <span
                            className={`advanced-chevron${isExpanded ? " advanced-chevron-open" : ""}`}
                          >
                            <ChevronRightIcon />
                          </span>
                        )}
                      </td>
                      <td className="font-medium">
                        <span className="channel-label-with-status">
                          {needsWeixinActivation && (
                            <AccountWarning tooltip={weixinActivationTooltip} />
                          )}
                          {account.warning && (
                            <AccountWarning
                              tooltip={account.warning}
                              actionUrl={account.warningActionUrl}
                            />
                          )}
                          <span>{channelLabel}</span>
                        </span>
                      </td>
                      <td>
                        {account.name ? (
                          <span className="tk-v1-table-truncate" title={account.name}>
                            {account.name}
                          </span>
                        ) : (
                          "\u2014"
                        )}
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <StatusBadge status={account.configured} t={t} />
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <StatusBadge status={displayedRunning} t={t} />
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        {account.dmPolicy
                          ? t(`channels.dmPolicyLabel_${account.dmPolicy}`, {
                              defaultValue: account.dmPolicy,
                            })
                          : "\u2014"}
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <div className="td-actions">
                          {account.warningActionUrl && (
                            <TkButton
                              type="button"
                              variant="secondary"
                              size="sm"
                              disabled={permissionVerifying === compositeKey}
                              onClick={async (event) => {
                                event.stopPropagation();
                                if (!permissionOpened.has(compositeKey)) {
                                  window.open(
                                    account.warningActionUrl!,
                                    "_blank",
                                    "noopener,noreferrer",
                                  );
                                  setPermissionOpened((current) =>
                                    new Set(current).add(compositeKey),
                                  );
                                  return;
                                }

                                setPermissionVerifying(compositeKey);
                                try {
                                  const result = await retryFeishuCallbackSetup(account.accountId);
                                  if (result.status === "permission_required") {
                                    window.open(
                                      result.permissionUrl,
                                      "_blank",
                                      "noopener,noreferrer",
                                    );
                                  } else {
                                    setPermissionOpened((current) => {
                                      const next = new Set(current);
                                      next.delete(compositeKey);
                                      return next;
                                    });
                                  }
                                } catch (error) {
                                  console.warn(
                                    "Failed to verify Feishu callback permission",
                                    error,
                                  );
                                } finally {
                                  setPermissionVerifying(null);
                                }
                              }}
                            >
                              {permissionVerifying === compositeKey
                                ? i18nLang.toLowerCase().startsWith("zh")
                                  ? "验证中..."
                                  : "Verifying..."
                                : permissionOpened.has(compositeKey)
                                  ? i18nLang.toLowerCase().startsWith("zh")
                                    ? "验证权限"
                                    : "Verify permission"
                                  : t("channels.grantFeishuPermission", {
                                      defaultValue: i18nLang.toLowerCase().startsWith("zh")
                                        ? "开通权限"
                                        : "Grant permission",
                                    })}
                            </TkButton>
                          )}
                          <TkButton
                            variant="secondary"
                            size="sm"
                            onClick={() => onEdit(channelId, account)}
                            disabled={isDeleting}
                          >
                            {t("common.edit")}
                          </TkButton>
                          <TkButton
                            variant="danger"
                            size="sm"
                            onClick={() => onDelete(channelId, account.accountId)}
                            disabled={isDeleting}
                          >
                            {isDeleting ? t("channels.deleting") : t("common.delete")}
                          </TkButton>
                        </div>
                      </td>
                    </TkInteractiveTableRow>
                    {isExpanded && canExpand && renderExpandedRow(compositeKey, channelId, account)}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </TkTableFrame>

      {/* Remove Confirm Dialog */}
      <ConfirmDialog
        isOpen={!!removeConfirm}
        onCancel={() => setRemoveConfirm(null)}
        onConfirm={confirmRemove}
        title={removeConfirm ? t("pairing.removeConfirmTitle", { entry: removeConfirm.entry }) : ""}
        message={t("pairing.removeConfirmMessage")}
        confirmLabel={t("common.remove")}
        cancelLabel={t("common.cancel")}
      />
    </TkPanel>
  );
}
