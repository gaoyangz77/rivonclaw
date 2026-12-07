import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import QRCode from "qrcode";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { LoadingSpinner } from "../../../components/LoadingSpinner.js";
import { useToast } from "../../../components/Toast.js";
import { RefreshIcon } from "../../../components/icons.js";
import { getHost } from "../../../host/index.js";
import {
  CREATE_WHATSAPP_ACCOUNT_BINDING_MUTATION,
  ASSIGN_AFFILIATE_WHATSAPP_ACCOUNT_MUTATION,
  REFRESH_WHATSAPP_ACCOUNT_BINDING_MUTATION,
  REVOKE_WHATSAPP_ACCOUNT_BINDING_MUTATION,
  START_WHATSAPP_QR_ONBOARDING_MUTATION,
  WHATSAPP_ACCOUNT_BINDINGS_QUERY,
  WHATSAPP_CONNECTOR_STATUS_QUERY,
  WHATSAPP_PROXIES_QUERY,
} from "../../../api/shops-queries.js";
import { AffiliateWhatsAppProxyPanel, proxyDisplayLabel } from "./AffiliateWhatsAppProxyPanel.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkCluster,
  TkEmptyState,
  TkFormStack,
  TkPanel,
  TkPanelHeader,
  TkTableFrame,
  TkText,
  type TkBadgeTone,
} from "../../../components/design-system/index.js";

type WhatsAppAccount = GQL.WhatsAppAccountBinding;
type WhatsAppProxy = GQL.WhatsAppProxy;

type QrPayload = {
  binding: WhatsAppAccount;
  qrBase64?: string | null;
  pairingCode?: string | null;
  qrCode?: string | null;
};

type ConnectorStatus = {
  configured: boolean;
  reachable: boolean;
  ready: boolean;
  httpStatus?: number | null;
  licenseRequired: boolean;
  message?: string | null;
  accountCounts: Array<{ status: GQL.WhatsAppAccountStatus; count: number }>;
  proxyCounts: Array<{ status: GQL.ProxyStatus; count: number }>;
};

/** Which surface of the connect modal is on screen. The proxy pool replaces the flow, never nests inside it. */
type PanelView = "CONNECT" | "PROXIES";
/** The three linear steps of the connect flow: prepare -> scan -> done. */
type ConnectStage = "IDLE" | "SCANNING" | "DONE";

const NO_PROXY_VALUE = "__NO_PROXY__";
/** WhatsApp pairing codes are short. Anything longer is a raw QR payload and must never be shown as a code. */
const MAX_PAIRING_CODE_LENGTH = 16;

export function AffiliateWhatsAppAccountPanel({
  businessDeveloperId = null,
  showAccountList = true,
  reconnectBindingId = null,
  onFlowComplete,
  onAccountsChanged,
}: {
  businessDeveloperId?: string | null;
  showAccountList?: boolean;
  reconnectBindingId?: string | null;
  onFlowComplete?: () => void;
  onAccountsChanged?: () => void | Promise<void>;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [view, setView] = useState<PanelView>("CONNECT");
  const [stage, setStage] = useState<ConnectStage>(reconnectBindingId ? "SCANNING" : "IDLE");
  const [selectedProxyId, setSelectedProxyId] = useState(NO_PROXY_VALUE);
  const [activeQr, setActiveQr] = useState<QrPayload | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);
  const [connectedBindingId, setConnectedBindingId] = useState<string | null>(null);
  const handledConnectedAccountIds = useRef(new Set<string>());
  const requestedReconnectIds = useRef(new Set<string>());
  /** Id of a binding this flow created that is not connected yet, so it can be revoked instead of orphaned. */
  const disposableBindingId = useRef<string | null>(null);
  /** Id of the binding this modal is currently showing a QR for, so a connect event for any other account is ignored. */
  const scanningBindingId = useRef<string | null>(reconnectBindingId);

  const {
    data: accountsData,
    loading: accountsLoading,
    refetch: refetchAccounts,
  } = useQuery<{ whatsAppAccountBindings: WhatsAppAccount[] }>(WHATSAPP_ACCOUNT_BINDINGS_QUERY, {
    fetchPolicy: "cache-and-network",
  });
  const { data: proxiesData } = useQuery<
    { whatsAppProxies: WhatsAppProxy[] },
    { status?: GQL.ProxyStatus | null }
  >(WHATSAPP_PROXIES_QUERY, {
    fetchPolicy: "cache-and-network",
  });
  const {
    data: connectorData,
    loading: connectorLoading,
    refetch: refetchConnectorStatus,
  } = useQuery<{ whatsAppConnectorStatus: ConnectorStatus }>(WHATSAPP_CONNECTOR_STATUS_QUERY, {
    fetchPolicy: "cache-and-network",
  });

  const [createBinding, { loading: creatingBinding }] = useMutation<
    { createWhatsAppAccountBinding: WhatsAppAccount },
    { proxyId?: string | null }
  >(CREATE_WHATSAPP_ACCOUNT_BINDING_MUTATION);
  const [assignBinding] = useMutation<
    { assignAffiliateWhatsAppAccount: WhatsAppAccount },
    { accountBindingId: string; businessDeveloperId: string }
  >(ASSIGN_AFFILIATE_WHATSAPP_ACCOUNT_MUTATION);
  const [startQr, { loading: startingQr }] = useMutation<
    { startWhatsAppQrOnboarding: QrPayload },
    { input: GQL.StartWhatsAppQrOnboardingInput }
  >(START_WHATSAPP_QR_ONBOARDING_MUTATION);
  const [refreshBinding, { loading: refreshingBinding }] = useMutation<
    { refreshWhatsAppAccountBinding: WhatsAppAccount },
    { bindingId: string }
  >(REFRESH_WHATSAPP_ACCOUNT_BINDING_MUTATION);
  const [revokeBinding, { loading: revokingBinding }] = useMutation<
    { revokeWhatsAppAccountBinding: WhatsAppAccount },
    { bindingId: string; deleteInstance?: boolean | null }
  >(REVOKE_WHATSAPP_ACCOUNT_BINDING_MUTATION);
  const revokeBindingRef = useRef(revokeBinding);
  revokeBindingRef.current = revokeBinding;

  const accounts = accountsData?.whatsAppAccountBindings ?? [];
  const visibleAccounts = businessDeveloperId
    ? accounts.filter((account) => account.businessDeveloperId === businessDeveloperId)
    : accounts;
  const proxies = proxiesData?.whatsAppProxies ?? [];
  const activeProxies = proxies.filter((proxy) => proxy.status === GQL.ProxyStatus.Active);
  const connectorStatus = connectorData?.whatsAppConnectorStatus ?? null;
  const busy = creatingBinding || startingQr || refreshingBinding || revokingBinding;
  const onboardingDisabled = busy || connectorLoading || !connectorStatus?.ready;
  const onboardingDisabledReason = connectorStatus
    ? connectorStatusText(t, connectorStatus)
    : t("ecommerce.affiliateWorkspace.whatsapp.connectorStatusLoading", {
        defaultValue: "Checking Evolution API connector status.",
      });
  // A proxy disabled from the proxy pool must not stay selected here.
  const effectiveProxyId =
    selectedProxyId !== NO_PROXY_VALUE &&
    !activeProxies.some((proxy) => proxy.id === selectedProxyId)
      ? NO_PROXY_VALUE
      : selectedProxyId;
  const connectedAccount = connectedBindingId
    ? (accounts.find((account) => account.id === connectedBindingId) ?? null)
    : null;

  const proxyOptions = useMemo(
    () => [
      {
        value: NO_PROXY_VALUE,
        label: t("ecommerce.affiliateWorkspace.whatsapp.noProxy", { defaultValue: "No proxy" }),
      },
      ...activeProxies.map((proxy) => ({
        value: proxy.id,
        label: proxyDisplayLabel(proxy),
      })),
    ],
    [activeProxies, t],
  );

  useEffect(() => {
    let cancelled = false;
    async function renderQr() {
      setQrImageUrl(null);
      if (!activeQr) return;
      const base64 = activeQr.qrBase64?.trim();
      if (base64) {
        setQrImageUrl(base64.startsWith("data:") ? base64 : `data:image/png;base64,${base64}`);
        return;
      }
      const qrCode = activeQr.qrCode?.trim();
      if (!qrCode) return;
      const url = await QRCode.toDataURL(qrCode, { width: 220, margin: 1 });
      if (!cancelled) setQrImageUrl(url);
    }
    renderQr().catch((err) => {
      if (!cancelled) showToast(err instanceof Error ? err.message : String(err), "error");
    });
    return () => {
      cancelled = true;
    };
  }, [activeQr, showToast]);

  useEffect(() => {
    return getHost().events.subscribe("affiliate-outreach-account-connected", (raw) => {
      const event = raw as { channel?: unknown; accountId?: unknown };
      if (event.channel !== "WHATSAPP") return;
      const accountId = typeof event.accountId === "string" ? event.accountId : undefined;
      // Another account connecting elsewhere must not finish this modal, or finish it under the wrong identity.
      const scanningId = reconnectBindingId ?? scanningBindingId.current;
      const flowMatches = Boolean(scanningId) && (!accountId || accountId === scanningId);
      const alreadyHandled = accountId ? handledConnectedAccountIds.current.has(accountId) : false;
      if (accountId) handledConnectedAccountIds.current.add(accountId);
      setActiveQr((current) => (!accountId || current?.binding.id === accountId ? null : current));
      void Promise.all([refetchAccounts(), refetchConnectorStatus()])
        .then(() => {
          void onAccountsChanged?.();
          if (flowMatches) {
            // The account exists now, so it is no longer an orphan this flow must clean up.
            if (!accountId || disposableBindingId.current === accountId) {
              disposableBindingId.current = null;
            }
            scanningBindingId.current = null;
            setConnectedBindingId(accountId ?? scanningId);
            setStage("DONE");
          }
          if (alreadyHandled) return;
          showToast(
            t("ecommerce.affiliateWorkspace.whatsapp.accountConnected", {
              defaultValue: "WhatsApp account connected.",
            }),
            "success",
          );
        })
        .catch((err: unknown) => {
          showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
        });
    });
  }, [
    onAccountsChanged,
    reconnectBindingId,
    refetchAccounts,
    refetchConnectorStatus,
    showToast,
    t,
  ]);

  useEffect(() => {
    if (!reconnectBindingId || !connectorStatus?.ready) return;
    setStage((current) => (current === "IDLE" ? "SCANNING" : current));
    if (requestedReconnectIds.current.has(reconnectBindingId)) return;
    requestedReconnectIds.current.add(reconnectBindingId);
    void handleStartQr(reconnectBindingId);
  }, [connectorStatus?.ready, reconnectBindingId]);

  useEffect(() => {
    return () => {
      const bindingId = disposableBindingId.current;
      disposableBindingId.current = null;
      if (!bindingId) return;
      void revokeBindingRef
        .current({ variables: { bindingId, deleteInstance: true } })
        .catch((err: unknown) => {
          console.error(
            "Failed to revoke the pending WhatsApp binding left by the connect flow",
            err,
          );
        });
    };
  }, []);

  async function handleConnectNew() {
    if (!connectorStatus?.ready) {
      showToast(onboardingDisabledReason, "error");
      return;
    }
    // Enter SCANNING before awaiting so a second click cannot create a second binding.
    setStage("SCANNING");
    setQrError(null);
    try {
      const created = await createBinding({
        variables: {
          proxyId: effectiveProxyId === NO_PROXY_VALUE ? null : effectiveProxyId,
        },
      });
      const bindingId = created.data?.createWhatsAppAccountBinding.id;
      if (!bindingId) {
        throw new Error(
          t("ecommerce.affiliateWorkspace.whatsapp.bindingCreateFailed", {
            defaultValue: "The WhatsApp account could not be created.",
          }),
        );
      }
      disposableBindingId.current = bindingId;
      if (businessDeveloperId) {
        await assignBinding({ variables: { accountBindingId: bindingId, businessDeveloperId } });
      }
      await handleStartQr(bindingId);
      await Promise.all([refetchAccounts(), refetchConnectorStatus()]);
      await onAccountsChanged?.();
    } catch (err) {
      // A binding created before the failure would otherwise be orphaned by the next attempt.
      discardPendingBinding();
      setStage("IDLE");
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  /** Revoke the not-yet-connected binding this flow created, if any, so no orphan is left behind. */
  function discardPendingBinding() {
    const bindingId = disposableBindingId.current;
    disposableBindingId.current = null;
    scanningBindingId.current = null;
    if (!bindingId) return;
    void revokeBinding({ variables: { bindingId, deleteInstance: true } })
      .then(() => Promise.all([refetchAccounts(), refetchConnectorStatus()]))
      .then(() => onAccountsChanged?.())
      .catch((err: unknown) => {
        showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
      });
  }

  async function handleStartQr(bindingId: string) {
    if (!connectorStatus?.ready) {
      showToast(onboardingDisabledReason, "error");
      return;
    }
    try {
      setQrError(null);
      setStage("SCANNING");
      scanningBindingId.current = bindingId;
      const result = await startQr({
        variables: {
          input: { bindingId },
        },
      });
      const payload = result.data?.startWhatsAppQrOnboarding;
      if (!payload) {
        throw new Error(
          t("ecommerce.affiliateWorkspace.whatsapp.qrDataMissing", {
            defaultValue: "The WhatsApp QR code could not be loaded.",
          }),
        );
      }
      if (payload.binding.status === GQL.WhatsAppAccountStatus.Connected) {
        setActiveQr(null);
        await Promise.all([refetchAccounts(), refetchConnectorStatus()]);
        await onAccountsChanged?.();
        if (disposableBindingId.current === bindingId) disposableBindingId.current = null;
        scanningBindingId.current = null;
        setConnectedBindingId(bindingId);
        setStage("DONE");
        return;
      }
      setActiveQr(payload);
      await Promise.all([refetchAccounts(), refetchConnectorStatus()]);
      await onAccountsChanged?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : t("ecommerce.updateFailed");
      setQrError(message);
      requestedReconnectIds.current.delete(bindingId);
      showToast(message, "error");
    }
  }

  function handleRestartQr(bindingId: string) {
    requestedReconnectIds.current.delete(bindingId);
    setActiveQr(null);
    void handleStartQr(bindingId);
  }

  function handleCancelScanning() {
    setActiveQr(null);
    setQrError(null);
    discardPendingBinding();
    if (reconnectBindingId) {
      // The reconnect flow has no earlier step to return to; leaving it ends the flow.
      onFlowComplete?.();
      return;
    }
    setStage("IDLE");
  }

  async function handleRefresh(bindingId: string) {
    try {
      await refreshBinding({ variables: { bindingId } });
      await Promise.all([refetchAccounts(), refetchConnectorStatus()]);
      await onAccountsChanged?.();
      showToast(
        t("ecommerce.affiliateWorkspace.whatsapp.refreshSuccess", {
          defaultValue: "WhatsApp account refreshed.",
        }),
        "success",
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function handleRevoke(bindingId: string) {
    try {
      await revokeBinding({ variables: { bindingId, deleteInstance: false } });
      if (activeQr?.binding.id === bindingId) setActiveQr(null);
      await Promise.all([refetchAccounts(), refetchConnectorStatus()]);
      await onAccountsChanged?.();
      showToast(
        t("ecommerce.affiliateWorkspace.whatsapp.revokeSuccess", {
          defaultValue: "WhatsApp account revoked.",
        }),
        "success",
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  if (view === "PROXIES") {
    return <AffiliateWhatsAppProxyPanel onBack={() => setView("CONNECT")} />;
  }

  const scanBindingId =
    reconnectBindingId ??
    activeQr?.binding.id ??
    disposableBindingId.current ??
    scanningBindingId.current;
  const pairingCode = activeQr?.pairingCode?.trim() ?? "";
  // The backend may still fall back to the raw QR payload; never render that as a pairing code.
  const showPairingCode =
    Boolean(pairingCode) &&
    pairingCode !== activeQr?.qrCode?.trim() &&
    pairingCode.length <= MAX_PAIRING_CODE_LENGTH;

  return (
    <TkFormStack
      className={
        stage === "SCANNING" ? "affiliate-whatsapp-panel affiliate-whatsapp-scan-panel" : undefined
      }
    >
      {showAccountList && stage === "IDLE" && (
        <TkPanel padding="none" clip>
          <TkPanelHeader
            headingLevel={2}
            title={t("ecommerce.affiliateWorkspace.whatsapp.title", {
              defaultValue: "WhatsApp outreach accounts",
            })}
            description={t("ecommerce.affiliateWorkspace.whatsapp.subtitle", {
              defaultValue:
                "Seller-level linked-device accounts used for affiliate creator outreach.",
            })}
            actions={
              <TkButton
                type="button"
                variant="secondary"
                size="sm"
                leadingIcon={<RefreshIcon size={15} />}
                onClick={() => {
                  void Promise.all([refetchAccounts(), refetchConnectorStatus()]);
                }}
                disabled={accountsLoading || connectorLoading}
                title={t("common.refresh", { defaultValue: "Refresh" })}
              >
                {accountsLoading || connectorLoading
                  ? t("common.loading")
                  : t("common.refresh", { defaultValue: "Refresh" })}
              </TkButton>
            }
          />
        </TkPanel>
      )}

      {connectorStatus && !connectorStatus.ready && (
        <TkAlert
          tone="warning"
          title={t("ecommerce.affiliateWorkspace.whatsapp.connectorStatus", {
            defaultValue: "Connector status",
          })}
        >
          {connectorStatusText(t, connectorStatus)}
        </TkAlert>
      )}

      {stage === "IDLE" && (
        <TkFormStack>
          <div>
            <strong>
              {t("ecommerce.affiliateWorkspace.whatsapp.connectIntroTitle", {
                defaultValue: "Connect a WhatsApp account",
              })}
            </strong>
            <br />
            <TkText tone="muted" as="span">
              {t("ecommerce.affiliateWorkspace.whatsapp.connectIntroHint", {
                defaultValue:
                  "Scan a QR code with the seller phone. The account is assigned to this BD automatically.",
              })}
            </TkText>
          </div>
          <div className="tk-v1-form-action-row">
            <TkChoiceSelect
              label={t("ecommerce.affiliateWorkspace.whatsapp.proxyLabel", {
                defaultValue: "Proxy for new account",
              })}
              hint={t("ecommerce.affiliateWorkspace.whatsapp.proxyOptional", {
                defaultValue: "A proxy is optional. Leave it empty to connect without one.",
              })}
              value={effectiveProxyId}
              onChange={setSelectedProxyId}
              options={proxyOptions}
              disabled={onboardingDisabled}
              width="lg"
            />
            <TkButton
              type="button"
              variant="primary"
              onClick={handleConnectNew}
              disabled={onboardingDisabled}
              title={onboardingDisabled ? onboardingDisabledReason : undefined}
            >
              {startingQr || creatingBinding
                ? t("common.loading")
                : t("ecommerce.affiliateWorkspace.whatsapp.connect", {
                    defaultValue: "Connect WhatsApp",
                  })}
            </TkButton>
          </div>
          <div>
            <TkButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setView("PROXIES")}
            >
              {t("ecommerce.affiliateWorkspace.whatsapp.manageProxies", {
                defaultValue: "Manage proxy pool",
              })}
            </TkButton>
          </div>
        </TkFormStack>
      )}

      {stage === "SCANNING" && (
        <>
          <div className="affiliate-whatsapp-scan-head">
            {reconnectBindingId && (
              <span className="affiliate-whatsapp-reconnect-pulse" aria-hidden="true" />
            )}
            <div>
              <strong>
                {reconnectBindingId
                  ? t("ecommerce.affiliateWorkspace.whatsapp.reconnectTitle", {
                      defaultValue: "Reconnect this WhatsApp account",
                    })
                  : t("ecommerce.affiliateWorkspace.whatsapp.scanTitle", {
                      defaultValue: "Scan with WhatsApp",
                    })}
              </strong>
              <span>
                {reconnectBindingId
                  ? t("ecommerce.affiliateWorkspace.whatsapp.reconnectHint", {
                      defaultValue:
                        "The existing account, BD ownership, proxy, and message routes will be preserved.",
                    })
                  : t("ecommerce.affiliateWorkspace.whatsapp.scanHint", {
                      defaultValue:
                        "Open WhatsApp on the seller phone, choose Linked devices, then scan this QR code.",
                    })}
              </span>
            </div>
          </div>

          {!connectorStatus?.ready ? (
            <div className="affiliate-whatsapp-scan-warning">
              <span>{onboardingDisabledReason}</span>
              <div className="affiliate-whatsapp-qr-actions">
                <TkButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleCancelScanning}
                  disabled={revokingBinding}
                >
                  {t("common.cancel", { defaultValue: "Cancel" })}
                </TkButton>
              </div>
            </div>
          ) : qrError ? (
            <div className="affiliate-whatsapp-scan-warning">
              <span>{qrError}</span>
              <div className="affiliate-whatsapp-qr-actions">
                <TkButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  leadingIcon={<RefreshIcon size={15} />}
                  onClick={() => scanBindingId && handleRestartQr(scanBindingId)}
                  disabled={startingQr || !scanBindingId}
                >
                  {t("common.retry", { defaultValue: "Try again" })}
                </TkButton>
                <TkButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleCancelScanning}
                  disabled={revokingBinding}
                >
                  {t("common.cancel", { defaultValue: "Cancel" })}
                </TkButton>
              </div>
            </div>
          ) : activeQr ? (
            <div className="affiliate-whatsapp-qr">
              <div className="affiliate-whatsapp-qr-frame">
                {qrImageUrl ? (
                  <img
                    src={qrImageUrl}
                    alt={t("ecommerce.affiliateWorkspace.whatsapp.qrAlt", {
                      defaultValue: "WhatsApp login QR code",
                    })}
                  />
                ) : (
                  <span>
                    {t("ecommerce.affiliateWorkspace.whatsapp.qrUnavailable", {
                      defaultValue: "QR image unavailable",
                    })}
                  </span>
                )}
              </div>
              <div className="affiliate-whatsapp-qr-copy">
                <ol className="affiliate-whatsapp-steps">
                  <li>
                    {t("ecommerce.affiliateWorkspace.whatsapp.scanStep1", {
                      defaultValue: "Open WhatsApp on the seller phone and go to Settings.",
                    })}
                  </li>
                  <li>
                    {t("ecommerce.affiliateWorkspace.whatsapp.scanStep2", {
                      defaultValue: "Tap Linked devices, then Link a device.",
                    })}
                  </li>
                  <li>
                    {t("ecommerce.affiliateWorkspace.whatsapp.scanStep3", {
                      defaultValue: "Point the camera at this QR code and wait for confirmation.",
                    })}
                  </li>
                </ol>
                <small>
                  {t("ecommerce.affiliateWorkspace.whatsapp.reconnectWaiting", {
                    defaultValue:
                      "This screen will update automatically after WhatsApp confirms the connection.",
                  })}
                </small>
                {showPairingCode && <code>{pairingCode}</code>}
                <div className="affiliate-whatsapp-qr-actions">
                  <TkButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    leadingIcon={<RefreshIcon size={15} />}
                    onClick={() => scanBindingId && handleRestartQr(scanBindingId)}
                    disabled={startingQr || !scanBindingId}
                  >
                    {t("ecommerce.affiliateWorkspace.whatsapp.refreshQr", {
                      defaultValue: "Refresh QR code",
                    })}
                  </TkButton>
                  <TkButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleCancelScanning}
                    disabled={revokingBinding}
                  >
                    {t("common.cancel", { defaultValue: "Cancel" })}
                  </TkButton>
                </div>
              </div>
            </div>
          ) : (
            <div className="affiliate-whatsapp-scan-loading">
              <span className="affiliate-whatsapp-scan-spinner" aria-hidden="true" />
              <span>
                {t("ecommerce.affiliateWorkspace.whatsapp.generatingQr", {
                  defaultValue: "Generating a secure QR code…",
                })}
              </span>
            </div>
          )}
        </>
      )}

      {stage === "DONE" && (
        <div className="affiliate-whatsapp-done">
          <span className="affiliate-whatsapp-done-mark" aria-hidden="true" />
          <strong>
            {t("ecommerce.affiliateWorkspace.whatsapp.accountConnected", {
              defaultValue: "WhatsApp account connected.",
            })}
          </strong>
          {connectedAccount && (
            <span>
              {connectedAccount.displayName ||
                connectedAccount.phoneNumber ||
                connectedAccount.evolutionInstanceName}
            </span>
          )}
          <TkButton type="button" variant="primary" onClick={() => onFlowComplete?.()}>
            {t("common.done", { defaultValue: "Done" })}
          </TkButton>
        </div>
      )}

      {showAccountList &&
        view === "CONNECT" &&
        stage === "IDLE" &&
        (visibleAccounts.length === 0 ? (
          accountsLoading ? (
            <LoadingSpinner variant="inline" />
          ) : (
            <TkEmptyState
              title={t("ecommerce.affiliateWorkspace.whatsapp.empty", {
                defaultValue: "No WhatsApp account connected yet.",
              })}
            />
          )
        ) : (
          <TkPanel padding="none" clip>
            <TkTableFrame variant="embedded">
              <table>
                <tbody>
                  {visibleAccounts.map((account) => (
                    <tr key={account.id}>
                      <td>
                        <strong>
                          {account.displayName ||
                            account.phoneNumber ||
                            account.evolutionInstanceName}
                        </strong>
                        <br />
                        <TkText tone="muted" size="supporting">
                          {account.phoneNumber || account.evolutionInstanceName}
                        </TkText>
                        {account.lastError && (
                          <>
                            <br />
                            <TkText tone="muted" size="supporting">
                              {account.lastError}
                            </TkText>
                          </>
                        )}
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <TkBadge tone={whatsAppStatusTone(account.status)}>
                          {whatsAppStatusLabel(t, account.status)}
                        </TkBadge>
                      </td>
                      <td className="tk-v1-table-cell-end">
                        <TkCluster gap="sm" justify="end">
                          <TkButton
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => handleStartQr(account.id)}
                            disabled={onboardingDisabled}
                            title={onboardingDisabled ? onboardingDisabledReason : undefined}
                          >
                            {t("ecommerce.affiliateWorkspace.whatsapp.qr", { defaultValue: "QR" })}
                          </TkButton>
                          <TkButton
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => handleRefresh(account.id)}
                            disabled={busy}
                          >
                            {t("common.refresh", { defaultValue: "Refresh" })}
                          </TkButton>
                          {account.status !== GQL.WhatsAppAccountStatus.Revoked && (
                            <TkButton
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => handleRevoke(account.id)}
                              disabled={busy}
                            >
                              {t("ecommerce.affiliateWorkspace.whatsapp.revoke", {
                                defaultValue: "Revoke",
                              })}
                            </TkButton>
                          )}
                        </TkCluster>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TkTableFrame>
          </TkPanel>
        ))}
    </TkFormStack>
  );
}

function whatsAppStatusTone(status: GQL.WhatsAppAccountStatus): TkBadgeTone {
  switch (status) {
    case GQL.WhatsAppAccountStatus.Connected:
      return "success";
    case GQL.WhatsAppAccountStatus.Revoked:
      return "neutral";
    case GQL.WhatsAppAccountStatus.Error:
      return "danger";
    default:
      return "warning";
  }
}

function whatsAppStatusLabel(
  t: ReturnType<typeof useTranslation>["t"],
  status: GQL.WhatsAppAccountStatus,
): string {
  return t(`ecommerce.affiliateWorkspace.whatsapp.status.${status}`, {
    defaultValue: status.replace(/_/g, " ").toLowerCase(),
  });
}

function connectorStatusText(
  t: ReturnType<typeof useTranslation>["t"],
  status: ConnectorStatus,
): string {
  if (!status.configured) {
    return t("ecommerce.affiliateWorkspace.whatsapp.connectorUnconfigured", {
      defaultValue: "Evolution API is not configured on the backend.",
    });
  }
  if (!status.reachable) {
    return t("ecommerce.affiliateWorkspace.whatsapp.connectorUnreachable", {
      defaultValue: "Evolution API is configured but unreachable.",
    });
  }
  if (status.licenseRequired) {
    return t("ecommerce.affiliateWorkspace.whatsapp.connectorLicenseRequired", {
      defaultValue: "Evolution API requires activation before onboarding.",
    });
  }
  if (!status.ready) {
    return t("ecommerce.affiliateWorkspace.whatsapp.connectorNotReady", {
      defaultValue: "Evolution API responded but is not ready.",
    });
  }
  return t("ecommerce.affiliateWorkspace.whatsapp.connectorReady", {
    defaultValue: "Evolution API is ready for seller onboarding.",
  });
}
