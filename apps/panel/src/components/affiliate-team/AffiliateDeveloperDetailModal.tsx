import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { AuthIcon, ChannelsIcon, InfoIcon, UserIcon } from "../icons.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkFormStack,
  TkLoadingState,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkTableFrame,
  TkModalTabs,
  TkText,
} from "../design-system/index.js";
import { validDeveloperIntake, validDeveloperShopScope } from "./affiliate-developer-form.js";
import type {
  DeveloperDetailTab,
  useAffiliateDeveloperRoster,
} from "./hooks/useAffiliateDeveloperRoster.js";
import { AffiliateBusinessDeveloperLoginPanel } from "./AffiliateBusinessDeveloperLoginPanel.js";
import { AffiliateBusinessDeveloperSearchCampaignsPanel } from "./AffiliateBusinessDeveloperSearchCampaignsPanel.js";
import { ShopScopeSummary } from "../ecommerce/ShopScopeSummary.js";
import { ChannelAccountsPanel } from "./AffiliateDeveloperChannels.js";
import { DeveloperProfileEditor } from "./AffiliateDeveloperEditor.js";

type Roster = ReturnType<typeof useAffiliateDeveloperRoster>;

/**
 * One BD's detail, a record detail: the BD's name, status and close action in the header, three
 * subjects as tabs (outreach channels with the escalation route and the Creator contacts, work
 * settings, the BD's login), one scroll region. Opened from the roster, or from the Creator list
 * by a BD's name.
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
    escalationRoute,
    saveDeveloper,
    writeBusy,
    myDeviceId,
    archiveBlocked,
    archiveBusy,
    handleArchiveDeveloper,
    closeDeveloperDetail,
  } = detail;
  const title =
    detailDeveloper?.displayName ??
    detailOnlyDeveloper?.displayName ??
    t("ecommerce.affiliateTeam.businessDeveloper");
  return (
    <Modal
      isOpen={Boolean(detailOnlyDeveloper || (detailDeveloper && detailSummary))}
      onClose={closeDeveloperDetail}
      title={title}
      hideHeader
      size="2xl"
      padding="none"
      closeLabel={t("common.close")}
      preventBackdropClose={writeBusy}
      portal
    >
      {detailOnlyDeveloper && !detailSummary && (
        <>
          <TkModalHeader title={title} />
          <TkModalBody>
            <TkLoadingState label={t("common.loading")} />
          </TkModalBody>
        </>
      )}
      {detailDeveloper && detailSummary && (
        <>
          <TkModalHeader
            data-tutorial-id="affiliate-bd-detail"
            title={detailDeveloper.displayName}
            description={
              <ShopScopeSummary
                regions={detailDeveloper.regions}
                shopIds={detailDeveloper.shopIds}
              />
            }
            meta={
              <>
                <TkBadge
                  dot
                  tone={
                    detailDeveloper.acceptingCreators && !detailDeveloper.archivedAt
                      ? "success"
                      : "neutral"
                  }
                >
                  {detailDeveloper.archivedAt
                    ? t("ecommerce.affiliateTeam.archivedStatus", { defaultValue: "Archived" })
                    : detailDeveloper.acceptingCreators
                      ? t("ecommerce.affiliateTeam.acceptingStatus", {
                          defaultValue: "Accepting",
                        })
                      : t("ecommerce.affiliateTeam.pausedStatus", { defaultValue: "Paused" })}
                </TkBadge>
                <TkBadge>
                  {detailDeveloper.agentAssistanceMode ===
                  GQL.AffiliateAgentAssistanceMode.HumanOnly
                    ? t("ecommerce.affiliateTeam.humanOnly")
                    : t("ecommerce.affiliateTeam.aiAssisted")}
                </TkBadge>
                <span>
                  {t("ecommerce.affiliateTeam.managedCreators", {
                    defaultValue: "Managed creators",
                  })}{" "}
                  <strong>{detailSummary.creatorRelationshipCount}</strong>
                </span>
                <span>
                  {t("ecommerce.affiliateTeam.connectedChannels")}{" "}
                  <strong>
                    {detailHealthyChannelCount}/{detailChannelCount}
                  </strong>
                </span>
              </>
            }
          />
          <TkModalTabs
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
          <TkModalBody scroll>
            <TkFormStack>
              {detailDeveloper.profileStatus ===
                GQL.AffiliateBusinessDeveloperProfileStatus.NeedsConfiguration && (
                <TkAlert
                  tone="warning"
                  title={t("ecommerce.affiliateTeam.profileNeedsConfiguration")}
                  actions={
                    <TkButton
                      variant="secondary"
                      size="sm"
                      type="button"
                      onClick={() => setDetailTab("SETTINGS")}
                    >
                      {t("ecommerce.affiliateTeam.reviewDeveloperProfile")}
                    </TkButton>
                  }
                >
                  {t("ecommerce.affiliateTeam.profileNeedsConfigurationHint")}
                </TkAlert>
              )}

              {detailTab === "CHANNELS" && (
                <TkFormStack
                  id="affiliate-bd-panel-channels"
                  role="tabpanel"
                  aria-labelledby="affiliate-bd-tab-channels"
                >
                  <TkText tone="muted" as="p" measure>
                    {t("ecommerce.affiliateTeam.channelTransferHint")}
                  </TkText>
                  <ChannelAccountsPanel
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
                  <ChannelAccountsPanel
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

                  <TkPanel padding="none" clip>
                    <TkPanelHeader
                      headingLevel={4}
                      title={t("ecommerce.affiliateWorkspace.escalations.routingTitle")}
                      description={t("ecommerce.affiliateWorkspace.escalations.routingHint")}
                    />
                    <TkPanelBody>
                      <TkFormStack gap="sm">
                        <div className="tk-v1-form-action-row">
                          <TkChoiceSelect
                            label={t("ecommerce.affiliateWorkspace.escalations.routingChannel")}
                            width="md"
                            value={form.escalationChannelId}
                            options={escalationRoute.channelOptions}
                            onChange={(value) =>
                              setForm({
                                ...form,
                                escalationChannelId: value,
                                escalationRecipientId: "",
                              })
                            }
                          />
                          <TkChoiceSelect
                            label={t("ecommerce.affiliateWorkspace.escalations.routingRecipient")}
                            width="md"
                            value={form.escalationRecipientId}
                            options={escalationRoute.recipientOptions}
                            hint={
                              escalationRoute.noRecipients
                                ? t("backendChannels.picker.noRecipients")
                                : undefined
                            }
                            onChange={(value) => setForm({ ...form, escalationRecipientId: value })}
                            disabled={!form.escalationChannelId}
                          />
                          <TkButton
                            variant="primary"
                            onClick={() => void saveDeveloper()}
                            disabled={
                              writeBusy ||
                              Boolean(form.escalationChannelId && !form.escalationRecipientId)
                            }
                          >
                            {writeBusy ? t("common.loading") : t("common.save")}
                          </TkButton>
                        </div>
                        {escalationRoute.error && (
                          <TkAlert tone="warning">{escalationRoute.error}</TkAlert>
                        )}
                      </TkFormStack>
                    </TkPanelBody>
                  </TkPanel>

                  <TkPanel padding="none" clip>
                    <TkPanelHeader
                      headingLevel={4}
                      title={t("ecommerce.affiliateTeam.creatorContacts", {
                        defaultValue: "Creator contacts on these accounts",
                      })}
                      description={t("ecommerce.affiliateTeam.creatorContactsHint", {
                        defaultValue:
                          "Each row is one concrete sender account → Creator contact route.",
                      })}
                      actions={<TkBadge>{detailChannelContacts.length}</TkBadge>}
                    />
                    {channelContactsLoading && !channelContactsLoaded ? (
                      <TkPanelBody>
                        <TkLoadingState size="inline" label={t("common.loading")} />
                      </TkPanelBody>
                    ) : detailChannelContacts.length > 0 ? (
                      <TkTableFrame variant="embedded">
                        <table>
                          <thead>
                            <tr>
                              <th>{t("ecommerce.affiliateTeam.contactColumn")}</th>
                              <th className="tk-v1-table-cell-shrink">
                                {t("ecommerce.affiliateTeam.channels")}
                              </th>
                              <th>{t("ecommerce.affiliateTeam.senderColumn")}</th>
                              <th className="tk-v1-table-cell-shrink">
                                {t("ecommerce.affiliateTeam.statusColumn")}
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {detailChannelContacts.map((contact) => {
                              const whatsapp =
                                contact.channel === GQL.AffiliateMessageChannel.Whatsapp;
                              const account = whatsapp
                                ? detailWhatsapp.find(
                                    (item) => item.id === contact.accountBindingId,
                                  )
                                : detailEmail.find((item) => item.id === contact.accountBindingId);
                              const accountAddress = whatsapp
                                ? detailWhatsapp.find(
                                    (item) => item.id === contact.accountBindingId,
                                  )?.phoneNumber
                                : detailEmail.find((item) => item.id === contact.accountBindingId)
                                    ?.emailAddress;
                              const address =
                                contact.creatorPhone ||
                                contact.creatorEmail ||
                                t("ecommerce.affiliateTeam.unknownContact", {
                                  defaultValue: "Provider identity",
                                });
                              return (
                                <tr key={contact.id}>
                                  <td>
                                    <strong>{contact.effectiveAlias || address}</strong>
                                    <br />
                                    <TkText tone="muted" size="supporting">
                                      {address}
                                    </TkText>
                                  </td>
                                  <td className="tk-v1-table-cell-shrink">
                                    <TkBadge tone={whatsapp ? "success" : "info"}>
                                      {whatsapp ? "WhatsApp" : "Outlook"}
                                    </TkBadge>
                                  </td>
                                  <td>
                                    <strong>
                                      {account?.displayName ||
                                        accountAddress ||
                                        t("ecommerce.affiliateTeam.unknownAccount", {
                                          defaultValue: "Unknown sender",
                                        })}
                                    </strong>
                                    <br />
                                    <TkText tone="muted" size="supporting">
                                      {accountAddress ||
                                        t("ecommerce.affiliateTeam.unknownAccount", {
                                          defaultValue: "Unavailable sender",
                                        })}
                                    </TkText>
                                  </td>
                                  <td className="tk-v1-table-cell-shrink">
                                    <TkBadge
                                      tone={
                                        contact.status ===
                                        GQL.AffiliateCreatorChannelContactStatus.Active
                                          ? "success"
                                          : "neutral"
                                      }
                                    >
                                      {t(
                                        `ecommerce.affiliateTeam.contactStatuses.${contact.status}`,
                                      )}
                                    </TkBadge>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </TkTableFrame>
                    ) : (
                      <TkPanelBody>
                        {t("ecommerce.affiliateTeam.noCreatorContacts", {
                          defaultValue:
                            "No Creator contact has been added on this BD's accounts yet.",
                        })}
                      </TkPanelBody>
                    )}
                  </TkPanel>
                </TkFormStack>
              )}

              {detailTab === "SETTINGS" && (
                <TkFormStack
                  id="affiliate-bd-panel-settings"
                  role="tabpanel"
                  aria-labelledby="affiliate-bd-tab-settings"
                >
                  <AffiliateBusinessDeveloperSearchCampaignsPanel developerId={detailDeveloper.id} />
                  <DeveloperProfileEditor
                    form={form}
                    setForm={setForm}
                    myDeviceId={myDeviceId}
                    t={t}
                  />
                </TkFormStack>
              )}

              {detailTab === "LOGIN" && (
                <TkFormStack
                  id="affiliate-bd-panel-login"
                  role="tabpanel"
                  aria-labelledby="affiliate-bd-tab-login"
                >
                  <TkText tone="muted" as="p" measure>
                    {t("ecommerce.affiliateTeam.login.subtitle")}
                  </TkText>
                  <AffiliateBusinessDeveloperLoginPanel developerId={detailDeveloper.id} />
                </TkFormStack>
              )}
            </TkFormStack>
          </TkModalBody>

          {detailTab === "SETTINGS" && (
            <TkModalFooter
              start={
                archiveBlocked ? (
                  <>
                    <InfoIcon />
                    {t("ecommerce.affiliateTeam.archiveBlockedHint", {
                      defaultValue:
                        "Move all creators and outreach accounts before archiving this BD.",
                    })}
                  </>
                ) : undefined
              }
              actions={
                !detailDeveloper.archivedAt ? (
                  <TkButton
                    variant="danger"
                    type="button"
                    onClick={handleArchiveDeveloper}
                    disabled={archiveBusy || archiveBlocked}
                  >
                    {t("ecommerce.affiliateTeam.archive")}
                  </TkButton>
                ) : undefined
              }
              primary={
                !detailDeveloper.archivedAt ? (
                  <TkButton
                    variant="primary"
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
                  </TkButton>
                ) : undefined
              }
            />
          )}
        </>
      )}
    </Modal>
  );
}
