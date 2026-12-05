import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkChoiceSelect,
  TkConfirmDialog as ConfirmDialog,
  TkEmptyState,
  TkFormStack,
  TkKeyValueList,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkText,
} from "../../../components/design-system/index.js";
import type { useAffiliateDeveloperRoster } from "../hooks/useAffiliateDeveloperRoster.js";
import { AffiliateEmailAccountPanel } from "./AffiliateEmailAccountPanel.js";
import { AffiliateWhatsAppAccountPanel } from "./AffiliateWhatsAppAccountPanel.js";
import { AffiliateWhatsAppProxyPanel } from "./AffiliateWhatsAppProxyPanel.js";
import { ChannelAccountsTable } from "./AffiliateDeveloperChannels.js";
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
  const channelName = (channel: "WHATSAPP" | "EMAIL" | null) =>
    channel === "WHATSAPP" ? "WhatsApp" : "Outlook";
  const transferTitle = pendingAccountTransfer
    ? `${t("ecommerce.affiliateTeam.transferAccount")} · ${channelName(pendingAccountTransfer.channel)}`
    : t("ecommerce.affiliateTeam.transferAccount");
  const connectTitle = `${t("ecommerce.affiliateTeam.connectChannel")} · ${channelName(connectChannel)}`;
  const proxyPoolTitle = t("ecommerce.affiliateWorkspace.whatsapp.proxyPool", {
    defaultValue: "Proxy pool",
  });
  const unassignedTitle = t("ecommerce.affiliateTeam.unassignedAccountsTitle", {
    defaultValue: "Unassigned outreach accounts",
  });
  const editorTitle = editingDeveloperName ?? t("ecommerce.affiliateTeam.newDeveloper");
  return (
    <>
      <Modal
        isOpen={Boolean(pendingAccountTransfer)}
        onClose={() => {
          if (transferBusy) return;
          setPendingAccountTransfer(null);
          setTransferTargetId("");
        }}
        title={transferTitle}
        hideHeader
        size="md"
        padding="none"
        preventBackdropClose={transferBusy}
        portal
      >
        {pendingAccountTransfer && (
          <>
            <TkModalHeader title={transferTitle} />
            <TkModalBody scroll>
              <TkFormStack>
                <TkKeyValueList
                  labelWidth="sm"
                  columns="single"
                  items={[
                    {
                      id: "account",
                      label: pendingAccountTransfer.channel === "WHATSAPP" ? "WhatsApp" : "Outlook",
                      value: (
                        <>
                          {pendingAccountTransfer.displayName ||
                            pendingAccountTransfer.phoneNumber ||
                            pendingAccountTransfer.emailAddress ||
                            t("ecommerce.affiliateTeam.unnamedAccount")}
                          {(pendingAccountTransfer.phoneNumber ||
                            pendingAccountTransfer.emailAddress) &&
                            pendingAccountTransfer.displayName && (
                              <TkText tone="muted" size="supporting" as="span">
                                {" "}
                                {pendingAccountTransfer.phoneNumber ||
                                  pendingAccountTransfer.emailAddress}
                              </TkText>
                            )}
                        </>
                      ),
                      sensitive: true,
                    },
                  ]}
                />
                <TkChoiceSelect
                  label={t("ecommerce.affiliateTeam.transferTarget")}
                  value={transferTargetId}
                  onChange={setTransferTargetId}
                  options={transferOwnerOptions}
                  placeholder={t("ecommerce.affiliateTeam.transferTargetPlaceholder")}
                  searchable
                  searchPlaceholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder")}
                  width="lg"
                />
                <TkAlert tone="warning">{t("ecommerce.affiliateTeam.transferConfirm")}</TkAlert>
              </TkFormStack>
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
        title={connectTitle}
        hideHeader
        size="lg"
        padding="none"
        portal
      >
        <TkModalHeader title={connectTitle} />
        <TkModalBody scroll>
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
        </TkModalBody>
      </Modal>

      <Modal
        isOpen={showProxyPool}
        onClose={() => setShowProxyPool(false)}
        title={proxyPoolTitle}
        hideHeader
        size="xl"
        padding="none"
        portal
      >
        <TkModalHeader title={proxyPoolTitle} />
        <TkModalBody scroll>
          <AffiliateWhatsAppProxyPanel />
        </TkModalBody>
      </Modal>

      <Modal
        isOpen={showUnassignedAccounts}
        onClose={() => setShowUnassignedAccounts(false)}
        title={unassignedTitle}
        hideHeader
        size="xl"
        padding="none"
        portal
      >
        <TkModalHeader
          title={unassignedTitle}
          description={t("ecommerce.affiliateTeam.unassignedAccountsHint", {
            defaultValue:
              "Assign each account to the BD who will use it for creator communication.",
          })}
        />
        <TkModalBody scroll>
          {unassignedChannelCount === 0 ? (
            <TkEmptyState
              title={t("ecommerce.affiliateTeam.noUnassignedAccounts", {
                defaultValue: "All outreach accounts are assigned.",
              })}
            />
          ) : (
            <ChannelAccountsTable
              showChannel
              entries={[
                ...unassignedWhatsapp.map((account) => ({ channel: "WHATSAPP" as const, account })),
                ...unassignedEmail.map((account) => ({ channel: "EMAIL" as const, account })),
              ]}
              ownerOptions={ownerOptions}
              onOwnerChange={requestAccountOwnerChange}
              t={t}
            />
          )}
        </TkModalBody>
      </Modal>

      <Modal
        isOpen={editing}
        onClose={closeDeveloperEditor}
        title={editorTitle}
        hideHeader
        size="lg"
        padding="none"
        preventBackdropClose={writeBusy}
        portal
      >
        <TkModalHeader title={editorTitle} />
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
