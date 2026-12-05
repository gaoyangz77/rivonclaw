import { useTranslation } from "react-i18next";
import { InfoIcon } from "../../../components/icons.js";
import { Select } from "../../../components/inputs/Select.js";
import {
  TkButton,
  TkConfirmDialog as ConfirmDialog,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
} from "../../../components/design-system/index.js";
import type { useAffiliateDeveloperRoster } from "../hooks/useAffiliateDeveloperRoster.js";
import { AffiliateEmailAccountPanel } from "./AffiliateEmailAccountPanel.js";
import { AffiliateWhatsAppAccountPanel } from "./AffiliateWhatsAppAccountPanel.js";
import { AffiliateWhatsAppProxyPanel } from "./AffiliateWhatsAppProxyPanel.js";
import { ChannelAccountRows } from "./AffiliateDeveloperChannels.js";
import { DeveloperEditor } from "./AffiliateDeveloperEditor.js";

type Roster = ReturnType<typeof useAffiliateDeveloperRoster>;

/** The dialogs of the BD roster that sit over the page: transfer, connect, proxy pool, unassigned accounts, new BD, confirmation. */
export function AffiliateDeveloperDialogs({
  transfer,
  connect,
  proxyPool,
  unassigned,
  editor,
  confirmation,
}: {
  transfer: Roster["transfer"];
  connect: Roster["connect"];
  proxyPool: Roster["proxyPool"];
  unassigned: Roster["unassigned"];
  editor: Roster["editor"];
  confirmation: Roster["confirmation"];
}) {
  const { t } = useTranslation();
  const {
    pendingAccountTransfer,
    setPendingAccountTransfer,
    transferTargetId,
    setTransferTargetId,
    transferBusy,
    transferOwnerOptions,
    confirmAccountTransfer,
  } = transfer;
  const {
    connectChannel,
    setConnectChannel,
    reconnectWhatsAppAccountId,
    setReconnectWhatsAppAccountId,
    businessDeveloperId,
    refreshChannelData,
  } = connect;
  const { showProxyPool, setShowProxyPool } = proxyPool;
  const {
    showUnassignedAccounts,
    setShowUnassignedAccounts,
    unassignedWhatsapp,
    unassignedEmail,
    unassignedChannelCount,
    ownerOptions,
    requestAccountOwnerChange,
  } = unassigned;
  const {
    editing,
    editingDeveloperName,
    closeDeveloperEditor,
    saveDeveloper,
    writeBusy,
    form,
    setForm,
    myDeviceId,
  } = editor;
  return (
    <>
      <Modal
        isOpen={Boolean(pendingAccountTransfer)}
        onClose={() => {
          if (transferBusy) return;
          setPendingAccountTransfer(null);
          setTransferTargetId("");
        }}
        title={
          pendingAccountTransfer
            ? `${t("ecommerce.affiliateTeam.transferAccount")} · ${pendingAccountTransfer.channel === "WHATSAPP" ? "WhatsApp" : "Outlook"}`
            : t("ecommerce.affiliateTeam.transferAccount")
        }
        size="md"
        className="affiliate-account-transfer-modal"
        padding="none"
        closeLabel={t("common.close")}
        preventBackdropClose={transferBusy}
        portal
      >
        {pendingAccountTransfer && (
          <>
            <TkModalBody className="affiliate-account-transfer-content">
              <div
                className={`affiliate-account-transfer-summary is-${pendingAccountTransfer.channel.toLowerCase()}`}
              >
                <span className="affiliate-account-transfer-mark" aria-hidden="true">
                  {pendingAccountTransfer.channel === "WHATSAPP" ? "W" : "O"}
                </span>
                <div>
                  <small>
                    {pendingAccountTransfer.channel === "WHATSAPP" ? "WhatsApp" : "Outlook"}
                  </small>
                  <strong>
                    {pendingAccountTransfer.displayName ||
                      pendingAccountTransfer.phoneNumber ||
                      pendingAccountTransfer.emailAddress ||
                      t("ecommerce.affiliateTeam.unnamedAccount")}
                  </strong>
                  {(pendingAccountTransfer.phoneNumber || pendingAccountTransfer.emailAddress) &&
                    pendingAccountTransfer.displayName && (
                      <span>
                        {pendingAccountTransfer.phoneNumber || pendingAccountTransfer.emailAddress}
                      </span>
                    )}
                </div>
              </div>
              <label className="affiliate-account-transfer-target">
                <span>{t("ecommerce.affiliateTeam.transferTarget")}</span>
                <Select
                  value={transferTargetId}
                  onChange={setTransferTargetId}
                  options={transferOwnerOptions}
                  placeholder={t("ecommerce.affiliateTeam.transferTargetPlaceholder")}
                  ariaLabel={t("ecommerce.affiliateTeam.transferTarget")}
                  searchable
                  searchPlaceholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder")}
                />
              </label>
              <p className="affiliate-account-transfer-warning">
                <InfoIcon />
                {t("ecommerce.affiliateTeam.transferConfirm")}
              </p>
            </TkModalBody>
            <TkModalFooter
              cancel={
                <TkButton
                  variant="secondary"
                  type="button"
                  onClick={() => {
                    setPendingAccountTransfer(null);
                    setTransferTargetId("");
                  }}
                  disabled={transferBusy}
                >
                  {t("common.cancel")}
                </TkButton>
              }
              primary={
                <TkButton
                  variant="primary"
                  type="button"
                  onClick={confirmAccountTransfer}
                  disabled={transferBusy || !transferTargetId}
                >
                  {t("ecommerce.affiliateTeam.confirmTransfer")}
                </TkButton>
              }
            />
          </>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(connectChannel && businessDeveloperId)}
        onClose={() => {
          setConnectChannel(null);
          setReconnectWhatsAppAccountId(null);
        }}
        title={
          connectChannel === "WHATSAPP"
            ? `${t("ecommerce.affiliateTeam.connectChannel")} · WhatsApp`
            : `${t("ecommerce.affiliateTeam.connectChannel")} · Outlook`
        }
        size="lg"
        className={`affiliate-channel-onboarding-modal ${connectChannel === "WHATSAPP" ? "is-whatsapp" : "is-email"}`}
        padding="none"
        closeLabel={t("common.close")}
        portal
      >
        {businessDeveloperId && connectChannel === "WHATSAPP" && (
          <AffiliateWhatsAppAccountPanel
            businessDeveloperId={businessDeveloperId}
            showAccountList={false}
            reconnectBindingId={reconnectWhatsAppAccountId}
            onFlowComplete={() => {
              setReconnectWhatsAppAccountId(null);
              setConnectChannel(null);
            }}
            onAccountsChanged={refreshChannelData}
          />
        )}
        {businessDeveloperId && connectChannel === "EMAIL" && (
          <AffiliateEmailAccountPanel
            businessDeveloperId={businessDeveloperId}
            showAccountList={false}
            onAccountsChanged={refreshChannelData}
          />
        )}
      </Modal>

      <Modal
        isOpen={showProxyPool}
        onClose={() => setShowProxyPool(false)}
        title={t("ecommerce.affiliateWorkspace.whatsapp.proxyPool", { defaultValue: "Proxy pool" })}
        size="xl"
        className="affiliate-proxy-pool-modal"
        closeLabel={t("common.close")}
        portal
      >
        <AffiliateWhatsAppProxyPanel />
      </Modal>

      <Modal
        isOpen={showUnassignedAccounts}
        onClose={() => setShowUnassignedAccounts(false)}
        title={t("ecommerce.affiliateTeam.unassignedAccountsTitle", {
          defaultValue: "Unassigned outreach accounts",
        })}
        size="xl"
        className="affiliate-unassigned-modal"
        padding="none"
        closeLabel={t("common.close")}
        portal
      >
        <div className="affiliate-unassigned-body">
          <p>
            {t("ecommerce.affiliateTeam.unassignedAccountsHint", {
              defaultValue:
                "Assign each account to the BD who will use it for creator communication.",
            })}
          </p>
          <ChannelAccountRows
            channel="WHATSAPP"
            accounts={unassignedWhatsapp}
            ownerOptions={ownerOptions}
            onOwnerChange={requestAccountOwnerChange}
            t={t}
          />
          <ChannelAccountRows
            channel="EMAIL"
            accounts={unassignedEmail}
            ownerOptions={ownerOptions}
            onOwnerChange={requestAccountOwnerChange}
            t={t}
          />
          {unassignedChannelCount === 0 && (
            <div className="affiliate-channel-empty">
              {t("ecommerce.affiliateTeam.noUnassignedAccounts", {
                defaultValue: "All outreach accounts are assigned.",
              })}
            </div>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={editing}
        onClose={closeDeveloperEditor}
        title={editingDeveloperName ?? t("ecommerce.affiliateTeam.newDeveloper")}
        size="xl"
        className="affiliate-developer-modal"
        padding="none"
        closeLabel={t("common.close")}
        preventBackdropClose={writeBusy}
        portal
      >
        <DeveloperEditor
          form={form}
          setForm={setForm}
          onCancel={closeDeveloperEditor}
          onSave={saveDeveloper}
          saving={writeBusy}
          myDeviceId={myDeviceId}
          t={t}
        />
      </Modal>

      <ConfirmDialog
        isOpen={confirmation.open}
        onCancel={confirmation.cancel}
        onConfirm={confirmation.confirm}
        title={confirmation.title}
        message={confirmation.message}
        confirmLabel={confirmation.label}
        cancelLabel={t("common.cancel")}
        confirmVariant={confirmation.kind === "MOVE_ACCOUNT" ? "primary" : "danger"}
      />
    </>
  );
}
