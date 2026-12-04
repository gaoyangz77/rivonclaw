import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  AuthIcon,
  ChannelsIcon,
  GlobeIcon,
  InfoIcon,
  UserIcon,
} from "../../../components/icons.js";
import { Select } from "../../../components/inputs/Select.js";
import { LoadingSpinner } from "../../../components/LoadingSpinner.js";
import { TkModal as Modal, TkTabs } from "../../../components/design-system/index.js";
import { validDeveloperIntake, validDeveloperShopScope } from "../affiliate-developer-form.js";
import type {
  DeveloperDetailTab,
  useAffiliateDeveloperRoster,
} from "../hooks/useAffiliateDeveloperRoster.js";
import { AffiliateBusinessDeveloperLoginPanel } from "./AffiliateBusinessDeveloperLoginPanel.js";
import { AffiliateBusinessDeveloperShopScopeSummary } from "./AffiliateBusinessDeveloperShopScopeSummary.js";
import { ChannelWorkspaceCard } from "./AffiliateDeveloperChannels.js";
import { DeveloperProfileEditor } from "./AffiliateDeveloperEditor.js";

type Roster = ReturnType<typeof useAffiliateDeveloperRoster>;

/**
 * One BD's detail: outreach channels with the escalation route and the Creator contacts, work
 * settings, and the BD's login. Opened from the roster, or from the Creator list by a BD's name.
 */
export function AffiliateDeveloperDetailModal({ detail }: { detail: Roster["detail"] }) {
  const { t } = useTranslation();
  const {
    detailOnlyDeveloper,
    detailDeveloper,
    detailSummary,
    detailTab,
    setDetailTab,
    detailFormDirty,
    detailNeedsProfileConfirmation,
    detailChannelCount,
    detailHealthyChannelCount,
    detailWhatsapp,
    detailEmail,
    detailChannelContacts,
    channelContactsLoading,
    channelContactsLoaded,
    connectChannel,
    setConnectChannel,
    setReconnectWhatsAppAccountId,
    handleSetPreferredAccount,
    preferredAccountBusy,
    beginAccountTransfer,
    form,
    setForm,
    escalationChannelOptions,
    visibleEscalationRecipientOptions,
    saveDeveloper,
    writeBusy,
    myDeviceId,
    archiveBlocked,
    archiveBusy,
    handleArchiveDeveloper,
    closeDeveloperDetail,
  } = detail;
  return (
    <Modal
      isOpen={Boolean(detailOnlyDeveloper || (detailDeveloper && detailSummary))}
      onClose={closeDeveloperDetail}
      title={
        detailDeveloper?.displayName ??
        detailOnlyDeveloper?.displayName ??
        t("ecommerce.affiliateTeam.businessDeveloper")
      }
      maxWidth={1180}
      className="affiliate-bd-detail-modal"
      padding="none"
      closeLabel={t("common.close")}
      preventBackdropClose={writeBusy}
      portal
    >
      {detailOnlyDeveloper && !detailSummary && <LoadingSpinner variant="inline" />}
      {detailDeveloper && detailSummary && (
        <>
          <div className="affiliate-bd-command-header" data-tutorial-id="affiliate-bd-detail">
            <div className="affiliate-bd-command-identity">
              <span className="affiliate-bd-command-avatar">
                <UserIcon />
                <i aria-hidden="true" />
              </span>
              <div>
                <div className="affiliate-bd-command-chips">
                  <span
                    className={`affiliate-bd-availability ${detailDeveloper.acceptingCreators && !detailDeveloper.archivedAt ? "is-accepting" : "is-paused"}`}
                  >
                    {detailDeveloper.archivedAt
                      ? t("ecommerce.affiliateTeam.archivedStatus", { defaultValue: "Archived" })
                      : detailDeveloper.acceptingCreators
                        ? t("ecommerce.affiliateTeam.acceptingStatus", {
                            defaultValue: "Accepting",
                          })
                        : t("ecommerce.affiliateTeam.pausedStatus", { defaultValue: "Paused" })}
                  </span>
                  <span>
                    {detailDeveloper.agentAssistanceMode ===
                    GQL.AffiliateAgentAssistanceMode.HumanOnly
                      ? t("ecommerce.affiliateTeam.humanOnly")
                      : t("ecommerce.affiliateTeam.aiAssisted")}
                  </span>
                </div>
                <p>
                  <GlobeIcon />
                  <AffiliateBusinessDeveloperShopScopeSummary
                    regions={detailDeveloper.regions}
                    shopIds={detailDeveloper.shopIds}
                  />
                </p>
              </div>
            </div>
            <div className="affiliate-bd-command-metrics">
              <div className="affiliate-bd-command-metric">
                <span>
                  {t("ecommerce.affiliateTeam.managedCreators", {
                    defaultValue: "Managed creators",
                  })}
                </span>
                <strong>{detailSummary.creatorRelationshipCount}</strong>
              </div>
              <div className="affiliate-bd-command-metric">
                <span>{t("ecommerce.affiliateTeam.connectedChannels")}</span>
                <strong>
                  {detailHealthyChannelCount}
                  <small>/{detailChannelCount}</small>
                </strong>
              </div>
            </div>
          </div>

          {detailDeveloper.profileStatus ===
            GQL.AffiliateBusinessDeveloperProfileStatus.NeedsConfiguration && (
            <div className="affiliate-bd-profile-review-banner">
              <InfoIcon />
              <div>
                <strong>{t("ecommerce.affiliateTeam.profileNeedsConfiguration")}</strong>
                <span>{t("ecommerce.affiliateTeam.profileNeedsConfigurationHint")}</span>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                type="button"
                onClick={() => setDetailTab("SETTINGS")}
              >
                {t("ecommerce.affiliateTeam.reviewDeveloperProfile")}
              </button>
            </div>
          )}

          <TkTabs
            items={[
              {
                id: "CHANNELS",
                label: t("ecommerce.affiliateTeam.channelsTab"),
                icon: <ChannelsIcon />,
                count: detailChannelCount,
                buttonProps: { "aria-controls": "affiliate-bd-panel-channels" },
              },
              {
                id: "SETTINGS",
                label: (
                  <>
                    {t("ecommerce.affiliateTeam.settingsTab")}
                    {detailFormDirty ? ` · ${t("ecommerce.affiliateTeam.unsavedChanges")}` : ""}
                  </>
                ),
                icon: <UserIcon />,
                buttonProps: { "aria-controls": "affiliate-bd-panel-settings" },
              },
              {
                id: "LOGIN",
                label: t("ecommerce.affiliateTeam.login.tab"),
                icon: <AuthIcon />,
                buttonProps: {
                  "aria-controls": "affiliate-bd-panel-login",
                  "data-tutorial-id": "affiliate-bd-login-tab",
                },
              },
            ]}
            value={detailTab}
            onChange={(value) => setDetailTab(value as DeveloperDetailTab)}
            label={t("ecommerce.affiliateTeam.detailTabsLabel")}
            idPrefix="affiliate-bd-tab"
          />

          <div className={`affiliate-bd-detail-scroll is-${detailTab.toLowerCase()}`}>
            {detailTab === "CHANNELS" && (
              <section
                id="affiliate-bd-panel-channels"
                className="affiliate-bd-channel-command"
                role="tabpanel"
                aria-labelledby="affiliate-bd-tab-channels"
              >
                <div className="affiliate-bd-command-section-head">
                  <div className="affiliate-bd-section-title">
                    <span className="affiliate-bd-section-icon">
                      <ChannelsIcon />
                    </span>
                    <div>
                      <strong>{t("ecommerce.affiliateTeam.channels")}</strong>
                      <span>{t("ecommerce.affiliateTeam.channelTransferHint")}</span>
                    </div>
                  </div>
                  <span>
                    {detailSummary.whatsappAccountCount + detailSummary.emailAccountCount}
                  </span>
                </div>
                <div className="affiliate-bd-channel-grid">
                  <ChannelWorkspaceCard
                    channel="WHATSAPP"
                    accounts={detailWhatsapp}
                    preferredAccountId={detailDeveloper.preferredWhatsAppAccountBindingId ?? null}
                    onSetPreferred={handleSetPreferredAccount}
                    preferredBusy={preferredAccountBusy}
                    onTransfer={beginAccountTransfer}
                    canConnect={!detailDeveloper.archivedAt}
                    connecting={connectChannel === "WHATSAPP"}
                    onConnect={() => {
                      setReconnectWhatsAppAccountId(null);
                      setConnectChannel((value) => (value === "WHATSAPP" ? null : "WHATSAPP"));
                    }}
                    onReconnect={(accountId) => {
                      setReconnectWhatsAppAccountId(accountId);
                      setConnectChannel("WHATSAPP");
                    }}
                    t={t}
                  />
                  <ChannelWorkspaceCard
                    channel="EMAIL"
                    accounts={detailEmail}
                    preferredAccountId={detailDeveloper.preferredEmailAccountBindingId ?? null}
                    onSetPreferred={handleSetPreferredAccount}
                    preferredBusy={preferredAccountBusy}
                    onTransfer={beginAccountTransfer}
                    canConnect={!detailDeveloper.archivedAt}
                    connecting={connectChannel === "EMAIL"}
                    onConnect={() =>
                      setConnectChannel((value) => (value === "EMAIL" ? null : "EMAIL"))
                    }
                    t={t}
                  />
                </div>
                <section className="affiliate-bd-escalation-routing">
                  <div className="affiliate-bd-command-section-head">
                    <div className="affiliate-bd-section-title">
                      <span className="affiliate-bd-section-icon">
                        <InfoIcon />
                      </span>
                      <div>
                        <strong>
                          {t("ecommerce.affiliateWorkspace.escalations.routingTitle")}
                        </strong>
                        <span>{t("ecommerce.affiliateWorkspace.escalations.routingHint")}</span>
                      </div>
                    </div>
                  </div>
                  <div className="affiliate-bd-escalation-routing-fields">
                    <label>
                      <span>{t("ecommerce.affiliateWorkspace.escalations.routingChannel")}</span>
                      <Select
                        value={form.escalationChannelId}
                        options={escalationChannelOptions}
                        onChange={(value) =>
                          setForm({
                            ...form,
                            escalationChannelId: value,
                            escalationRecipientId: "",
                          })
                        }
                      />
                    </label>
                    <label>
                      <span>{t("ecommerce.affiliateWorkspace.escalations.routingRecipient")}</span>
                      <Select
                        value={form.escalationRecipientId}
                        options={visibleEscalationRecipientOptions}
                        onChange={(value) => setForm({ ...form, escalationRecipientId: value })}
                        disabled={!form.escalationChannelId}
                      />
                    </label>
                    <button
                      className="btn btn-primary"
                      type="button"
                      onClick={() => void saveDeveloper()}
                      disabled={
                        writeBusy ||
                        Boolean(form.escalationChannelId && !form.escalationRecipientId)
                      }
                    >
                      {writeBusy ? t("common.loading") : t("common.save")}
                    </button>
                  </div>
                </section>
                <div className="affiliate-bd-contact-ledger">
                  <div className="affiliate-bd-command-section-head">
                    <div className="affiliate-bd-section-title">
                      <span className="affiliate-bd-section-icon">
                        <UserIcon />
                      </span>
                      <div>
                        <strong>
                          {t("ecommerce.affiliateTeam.creatorContacts", {
                            defaultValue: "Creator contacts on these accounts",
                          })}
                        </strong>
                        <span>
                          {t("ecommerce.affiliateTeam.creatorContactsHint", {
                            defaultValue:
                              "Each row is one concrete sender account → Creator contact route.",
                          })}
                        </span>
                      </div>
                    </div>
                    <span>{detailChannelContacts.length}</span>
                  </div>
                  {channelContactsLoading && !channelContactsLoaded ? (
                    <LoadingSpinner variant="inline" />
                  ) : detailChannelContacts.length > 0 ? (
                    <div className="affiliate-bd-contact-list">
                      {detailChannelContacts.map((contact) => {
                        const account =
                          contact.channel === GQL.AffiliateMessageChannel.Whatsapp
                            ? detailWhatsapp.find((item) => item.id === contact.accountBindingId)
                            : detailEmail.find((item) => item.id === contact.accountBindingId);
                        const accountAddress =
                          contact.channel === GQL.AffiliateMessageChannel.Whatsapp
                            ? detailWhatsapp.find((item) => item.id === contact.accountBindingId)
                                ?.phoneNumber
                            : detailEmail.find((item) => item.id === contact.accountBindingId)
                                ?.emailAddress;
                        const address =
                          contact.creatorPhone ||
                          contact.creatorEmail ||
                          t("ecommerce.affiliateTeam.unknownContact", {
                            defaultValue: "Provider identity",
                          });
                        return (
                          <div className="affiliate-bd-contact-row" key={contact.id}>
                            <span
                              className={`affiliate-bd-contact-channel is-${contact.channel.toLowerCase()}`}
                            >
                              {contact.channel === GQL.AffiliateMessageChannel.Whatsapp
                                ? "WhatsApp"
                                : "Outlook"}
                            </span>
                            <div>
                              <strong>{contact.effectiveAlias || address}</strong>
                              <small>{address}</small>
                            </div>
                            <span className="affiliate-bd-contact-bridge">←</span>
                            <div>
                              <strong>
                                {account?.displayName ||
                                  accountAddress ||
                                  t("ecommerce.affiliateTeam.unknownAccount", {
                                    defaultValue: "Unknown sender",
                                  })}
                              </strong>
                              <small>
                                {accountAddress ||
                                  t("ecommerce.affiliateTeam.unknownAccount", {
                                    defaultValue: "Unavailable sender",
                                  })}
                              </small>
                            </div>
                            <span
                              className={`affiliate-channel-health ${contact.status.toLowerCase()}`}
                            >
                              {contact.status}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="affiliate-bd-channel-card-empty">
                      {t("ecommerce.affiliateTeam.noCreatorContacts", {
                        defaultValue:
                          "No Creator contact has been added on this BD's accounts yet.",
                      })}
                    </div>
                  )}
                </div>
              </section>
            )}

            {detailTab === "SETTINGS" && (
              <section
                id="affiliate-bd-panel-settings"
                className="affiliate-bd-profile-section"
                role="tabpanel"
                aria-labelledby="affiliate-bd-tab-settings"
              >
                <div className="affiliate-bd-command-section-head">
                  <div className="affiliate-bd-section-title">
                    <span className="affiliate-bd-section-icon">
                      <UserIcon />
                    </span>
                    <div>
                      <strong>
                        {t("ecommerce.affiliateTeam.detailOverview", {
                          defaultValue: "Overview",
                        })}
                      </strong>
                      <span>{t("ecommerce.affiliateTeam.workingStyle")}</span>
                    </div>
                  </div>
                </div>
                <DeveloperProfileEditor
                  form={form}
                  setForm={setForm}
                  myDeviceId={myDeviceId}
                  t={t}
                />
              </section>
            )}

            {detailTab === "LOGIN" && (
              <section
                id="affiliate-bd-panel-login"
                className="affiliate-bd-profile-section"
                role="tabpanel"
                aria-labelledby="affiliate-bd-tab-login"
              >
                <div className="affiliate-bd-command-section-head">
                  <div className="affiliate-bd-section-title">
                    <span className="affiliate-bd-section-icon">
                      <AuthIcon />
                    </span>
                    <div>
                      <strong>{t("ecommerce.affiliateTeam.login.title")}</strong>
                      <span>{t("ecommerce.affiliateTeam.login.subtitle")}</span>
                    </div>
                  </div>
                </div>
                <AffiliateBusinessDeveloperLoginPanel developerId={detailDeveloper.id} />
              </section>
            )}
          </div>

          {detailTab === "SETTINGS" && (
            <div className="affiliate-bd-detail-footer">
              {archiveBlocked && (
                <span className="affiliate-bd-archive-note">
                  <InfoIcon />
                  {t("ecommerce.affiliateTeam.archiveBlockedHint", {
                    defaultValue:
                      "Move all creators and outreach accounts before archiving this BD.",
                  })}
                </span>
              )}
              <div>
                {!detailDeveloper.archivedAt && (
                  <button
                    className="btn btn-danger"
                    type="button"
                    onClick={handleArchiveDeveloper}
                    disabled={archiveBusy || archiveBlocked}
                  >
                    {t("ecommerce.affiliateTeam.archive")}
                  </button>
                )}
                {!detailDeveloper.archivedAt && (
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={saveDeveloper}
                    disabled={
                      writeBusy ||
                      !form.displayName.trim() ||
                      !validDeveloperIntake(form) ||
                      !validDeveloperShopScope(form) ||
                      (!detailFormDirty && !detailNeedsProfileConfirmation)
                    }
                  >
                    {t("common.save")}
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
