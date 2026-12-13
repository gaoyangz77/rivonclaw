import { LoadedListBackToTop } from "../../../components/navigation/LoadedListBackToTop.js";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { TkConfirmDialog as ConfirmDialog } from "../../../components/design-system/index.js";
import { useRoleDisplayName } from "../hooks/useRoleDisplayName.js";
import { useSubAccounts } from "../hooks/useSubAccounts.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";
import { AccountRolesPanel } from "./AccountRolesPanel.js";
import { SubAccountFormModal } from "./SubAccountFormModal.js";
import { assignableMemberRoles, isBusinessDeveloperMember } from "../account-utils.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkEmptyState,
  TkField,
  TkFilterBar,
  TkItemList,
  TkLoadingState,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkText,
} from "../../../components/design-system/index.js";
import { AccountListRow } from "./AccountChipList.js";
import { ShopScopeSummary } from "../../../components/ecommerce/ShopScopeSummary.js";
import { isUnrestrictedShopScope } from "../../../lib/affiliate-bd-shop-scope.js";
import { getHost, hostSupports } from "../../../host/index.js";
import { useToast } from "../../../components/Toast.js";
import { usePlanSubAccounts } from "../../../components/billing/usePlanAccess.js";
import {
  PlanRefusalAlert,
  PlanSubAccountCounter,
  PlanSubAccountLimitNotice,
} from "../../../components/billing/PlanNotices.js";

const MEMBER_BATCH_SIZE = 5;

/**
 * Sub-account management, shown only to the owner of an account.
 *
 * Members are gated at the sidebar by the scopes their role grants; this
 * section is where those members and roles are administered.
 */
export const SubAccountsSection = observer(function SubAccountsSection() {
  const { t, i18n } = useTranslation();
  const subAccounts = useSubAccounts();
  // Credit plans (ADR-136 §4): the plan's sub-account limit. Adding and re-enabling take a slot.
  const planSlots = usePlanSubAccounts();
  const noFreeSlot = planSlots.applies && planSlots.reached;
  const [formOpen, setFormOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [confirmDeleteMemberId, setConfirmDeleteMemberId] = useState<string | null>(null);
  const [switchingMemberId, setSwitchingMemberId] = useState<string | null>(null);
  const [memberSearch, setMemberSearch] = useState("");
  const [visibleMemberLimit, setVisibleMemberLimit] = useState(MEMBER_BATCH_SIZE);
  const { showToast } = useToast();

  async function loginAsMember(memberId: string) {
    setSwitchingMemberId(memberId);
    try {
      await getHost().auth.switchToMember(memberId);
    } catch (error) {
      const code = (error as { code?: string } | null)?.code;
      const message =
        code === "ACCOUNT_SWITCH_CLIENT_UNAVAILABLE"
          ? t("subAccounts.loginAsClientUpdateRequired")
          : code === "ACCOUNT_SWITCH_BACKEND_UNAVAILABLE"
            ? t("subAccounts.loginAsServerUpdateRequired")
            : error instanceof Error
              ? error.message
              : String(error);
      showToast(
        t("common.operationFailed", {
          message,
        }),
        "error",
      );
    } finally {
      setSwitchingMemberId(null);
    }
  }

  const { members, roles } = subAccounts;
  const { ofMember } = useRoleDisplayName(roles);
  const search = memberSearch.normalize("NFKC").trim().toLocaleLowerCase();
  const visibleMembers = members.filter((member) =>
    [member.name, member.email, ofMember(member)].some((value) =>
      value?.normalize("NFKC").toLocaleLowerCase().includes(search),
    ),
  );
  const canCreateMember = assignableMemberRoles(roles).length > 0 && !noFreeSlot;
  const businessDeveloperLocation = {
    section: t("nav.affiliateManagement"),
    page: t("nav.affiliateTeam"),
  };
  const editingMember = editingMemberId
    ? (members.find((member) => member.id === editingMemberId) ?? null)
    : null;
  const confirmDeleteMember = confirmDeleteMemberId
    ? (members.find((member) => member.id === confirmDeleteMemberId) ?? null)
    : null;

  function openCreate() {
    setEditingMemberId(null);
    setFormOpen(true);
  }

  function openEdit(memberId: string) {
    setEditingMemberId(memberId);
    setFormOpen(true);
  }

  function closeForm() {
    subAccounts.clearPlanRefusal();
    setFormOpen(false);
    setEditingMemberId(null);
  }

  return (
    <>
      <PlanSubAccountLimitNotice />
      {!formOpen && <PlanRefusalAlert error={subAccounts.planRefusal} />}
      {subAccounts.loadError && (
        <TkAlert tone="danger">
          {t("common.operationFailed", { message: subAccounts.loadError.message })}
        </TkAlert>
      )}

      <TkPanel as="section" padding="none" clip data-tutorial-id="account-members">
        <TkPanelHeader
          headingLevel={2}
          title={t("subAccounts.title")}
          description={t("subAccounts.description")}
          actions={
            <>
              <TkText tone="muted" size="supporting">
                <PlanSubAccountCounter />
              </TkText>
              <TkButton
                variant="primary"
                onClick={openCreate}
                disabled={!canCreateMember}
                title={
                  assignableMemberRoles(roles).length === 0
                    ? t("subAccounts.needRoleFirst")
                    : undefined
                }
              >
                {t("subAccounts.createMember")}
              </TkButton>
            </>
          }
        />
        <TkFilterBar
          label={t("subAccounts.searchMembers")}
          search={
            <TkField
              type="search"
              width="lg"
              hideLabel
              label={t("subAccounts.searchMembers")}
              placeholder={t("subAccounts.searchMembersPlaceholder")}
              value={memberSearch}
              onChange={(event) => {
                setMemberSearch(event.target.value);
                setVisibleMemberLimit(MEMBER_BATCH_SIZE);
              }}
            />
          }
        />
        <TkPanelBody>
          {subAccounts.loading && members.length === 0 ? (
            <TkLoadingState label={t("common.loading")} />
          ) : members.length === 0 ? (
            <TkEmptyState title={t("subAccounts.noMembers")} />
          ) : visibleMembers.length === 0 ? (
            <div role="status">
              <TkEmptyState title={t("subAccounts.noMatchingMembers")} />
            </div>
          ) : (
            <TkItemList divided>
              {visibleMembers.slice(0, visibleMemberLimit).map((member) => (
                <AccountListRow
                  key={member.id}
                  name={member.name || member.email}
                  badges={
                    <TkBadge tone={member.disabled ? "neutral" : "success"}>
                      {member.disabled
                        ? t("subAccounts.statusDisabled")
                        : t("subAccounts.statusActive")}
                    </TkBadge>
                  }
                  meta={[
                    member.email,
                    ofMember(member) || t("subAccounts.noRole"),
                    t("subAccounts.createdAt", {
                      date: formatLocalizedDate(member.createdAt, i18n.language),
                    }),
                  ]}
                  hint={
                    isBusinessDeveloperMember(member) ? (
                      t("subAccounts.businessDeveloperMemberHint", businessDeveloperLocation)
                    ) : isUnrestrictedShopScope(member.shopAccess) ? null : (
                      <>
                        {t("subAccounts.shopScopeLead")}
                        <ShopScopeSummary
                          regions={member.shopAccess.regions}
                          shopIds={member.shopAccess.shopIds}
                        />
                      </>
                    )
                  }
                  chips={
                    member.scopes.length === 0
                      ? [{ key: "none", label: t("subAccounts.noScopes") }]
                      : member.scopes.map((scope) => ({
                          key: scope,
                          label: t(`subAccounts.scope.${scope}`),
                        }))
                  }
                  actions={
                    <>
                      {hostSupports("desktopAuthFlows") && (
                        <TkButton
                          size="sm"
                          variant="secondary"
                          disabled={member.disabled || switchingMemberId !== null}
                          onClick={() => void loginAsMember(member.id)}
                        >
                          {t(
                            switchingMemberId === member.id
                              ? "common.loading"
                              : "subAccounts.loginAs",
                          )}
                        </TkButton>
                      )}
                      {!isBusinessDeveloperMember(member) && (
                        <>
                          <TkButton size="sm" onClick={() => openEdit(member.id)}>
                            {t("common.edit")}
                          </TkButton>
                          <TkButton
                            size="sm"
                            onClick={() =>
                              subAccounts.updateMember({
                                memberId: member.id,
                                disabled: !member.disabled,
                              })
                            }
                            disabled={subAccounts.savingMember || (member.disabled && noFreeSlot)}
                          >
                            {member.disabled ? t("subAccounts.enable") : t("subAccounts.disable")}
                          </TkButton>
                          <TkButton
                            variant="danger"
                            size="sm"
                            onClick={() => setConfirmDeleteMemberId(member.id)}
                            disabled={subAccounts.deletingMember}
                          >
                            {t("common.delete")}
                          </TkButton>
                        </>
                      )}
                    </>
                  }
                />
              ))}
            </TkItemList>
          )}
          <LoadedListBackToTop
            enabled={
              visibleMemberLimit > MEMBER_BATCH_SIZE && visibleMembers.length > MEMBER_BATCH_SIZE
            }
          />
        </TkPanelBody>
        {visibleMembers.length > visibleMemberLimit && (
          <TkPanelFooter align="end">
            <TkButton
              variant="secondary"
              onClick={() => setVisibleMemberLimit((limit) => limit + MEMBER_BATCH_SIZE)}
            >
              {t("subAccounts.showMoreMembers")}
            </TkButton>
          </TkPanelFooter>
        )}
      </TkPanel>

      <AccountRolesPanel
        roles={roles}
        savingRole={subAccounts.savingRole}
        deletingRole={subAccounts.deletingRole}
        onWriteRole={subAccounts.writeRole}
        onDeleteRole={subAccounts.deleteRole}
      />

      <SubAccountFormModal
        isOpen={formOpen}
        editingMember={editingMember}
        roles={roles}
        saving={subAccounts.savingMember}
        planRefusal={subAccounts.planRefusal}
        reEnableBlocked={noFreeSlot}
        onCreate={subAccounts.createMember}
        onUpdate={subAccounts.updateMember}
        onClose={closeForm}
      />

      <ConfirmDialog
        isOpen={confirmDeleteMember !== null}
        title={t("subAccounts.deleteMemberTitle")}
        message={t("subAccounts.deleteMemberMessage", {
          email: confirmDeleteMember?.email ?? "",
        })}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          const memberId = confirmDeleteMemberId;
          setConfirmDeleteMemberId(null);
          if (memberId) subAccounts.deleteMember(memberId);
        }}
        onCancel={() => setConfirmDeleteMemberId(null)}
      />
    </>
  );
});
