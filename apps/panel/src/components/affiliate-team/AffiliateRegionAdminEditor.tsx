import { useState } from "react";
import { PlanRefusalAlert } from "../billing/PlanNotices.js";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkChoiceSelect,
  TkField,
  TkFormStack,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkPrivate,
  TkKeyValueList,
} from "../design-system/index.js";
import { openPanelRoute } from "../../lib/open-route.js";
import {
  isShopScopeDraftChanged,
  isShopScopeDraftSaveable,
  scopeShopsFrom,
  shopScopeDraftFrom,
  shopScopeOfDraft,
  type BusinessDeveloperShopScopeDraft,
} from "../../lib/affiliate-bd-shop-scope.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import {
  defaultStaffPermissions,
  displayNameAfterMemberPick,
  memberLabel,
  sameStaffPermissions,
  unboundEligibleMembers,
  type TeamStructure,
} from "./affiliate-team-structure.js";
import type { RegionAdminSaveInput } from "./hooks/useAffiliateTeamStructure.js";
import { ShopScopeEditor } from "../ecommerce/ShopScopeEditor.js";
import { AffiliateStaffPermissionsField } from "./AffiliateStaffPermissionsField.js";
import { ACCOUNT_MEMBERS_ROUTE } from "./AffiliateTeamLeadEditor.js";
import "./AffiliateTeamStructure.css";

/**
 * A new region admin starts on "specific" with nothing ticked, which cannot be
 * saved: unrestricted access has to be chosen on purpose, never inherited from
 * an empty form.
 */
const NEW_REGION_ADMIN_SCOPE: BusinessDeveloperShopScopeDraft = {
  shopScopeMode: "SPECIFIC",
  regions: [],
  shopIds: [],
};

/**
 * Creates or edits one region admin profile (ADR-112) and the permissions it
 * holds (ADR-113). The scope is the
 * ADR-110 region and shop editor, reused as is. The drafts are primitives
 * seeded once on mount; the stored profile is re-read from the structure.
 */
export const AffiliateRegionAdminEditor = observer(function AffiliateRegionAdminEditor({
  structure,
  adminId,
  initialMemberUserId,
  saving,
  planRefusal,
  onClose,
  onSave,
}: {
  structure: TeamStructure;
  /** null creates a new region admin. */
  adminId: string | null;
  /** Creating only: the member the form starts with, when it is among the members still free. */
  initialMemberUserId?: string;
  saving: boolean;
  /** The last change the plan refused; the editor stays open on a refusal, so it shows it here. */
  planRefusal?: unknown;
  onClose: () => void;
  onSave: (input: RegionAdminSaveInput) => void;
}) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const admin = adminId
    ? (structure.regionAdmins.find((candidate) => candidate.id === adminId) ?? null)
    : null;
  const members = unboundEligibleMembers(structure.eligibleRegionAdminMembers);
  const initialMember = admin
    ? undefined
    : members.find((member) => member.userId === initialMemberUserId);
  const [memberUserId, setMemberUserId] = useState(initialMember?.userId ?? "");
  const [displayName, setDisplayName] = useState(
    admin?.displayName ?? initialMember?.name?.trim() ?? "",
  );
  const [scope, setScope] = useState<BusinessDeveloperShopScopeDraft>(() =>
    admin
      ? shopScopeDraftFrom(admin, new Set(scopeShopsFrom(entityStore.shops).map((shop) => shop.id)))
      : NEW_REGION_ADMIN_SCOPE,
  );
  // A new region admin starts on the role default; an existing one on what it holds.
  const [permissions, setPermissions] = useState(
    () => admin?.permissions ?? defaultStaffPermissions("REGION_ADMIN"),
  );

  function pickMember(userId: string) {
    const byId = (id: string) => members.find((member) => member.userId === id);
    setDisplayName((draft) => displayNameAfterMemberPick(draft, byId(memberUserId), byId(userId)));
    setMemberUserId(userId);
  }
  const boundMember = admin
    ? structure.eligibleRegionAdminMembers.find((member) => member.userId === admin.memberUserId)
    : null;

  const name = displayName.trim();
  const scopeSaveable = isShopScopeDraftSaveable(scope);
  const permissionsChanged = !admin || !sameStaffPermissions(permissions, admin.permissions);
  const changed = admin
    ? name !== admin.displayName || isShopScopeDraftChanged(scope, admin) || permissionsChanged
    : true;
  const canSave =
    Boolean(name) && scopeSaveable && changed && (admin ? true : Boolean(memberUserId));

  const editorTitle = t(
    admin
      ? "ecommerce.affiliateTeam.regionAdminEditTitle"
      : "ecommerce.affiliateTeam.regionAdminAddTitle",
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      preventBackdropClose={saving}
      title={editorTitle}
      hideHeader
      size="lg"
      padding="none"
    >
      <form
        className="tk-v1-modal-form-shell"
        onSubmit={(event) => {
          event.preventDefault();
          if (!canSave || saving) return;
          onSave({
            id: admin?.id,
            memberUserId: admin ? undefined : memberUserId,
            displayName: name,
            ...shopScopeOfDraft(scope),
            permissions,
            permissionsChanged,
          });
        }}
      >
        <TkModalHeader title={editorTitle} />
        <TkModalBody scroll>
          <TkFormStack>
            <PlanRefusalAlert error={planRefusal} />
            {admin ? (
              boundMember ? (
                <TkKeyValueList
                  labelWidth="sm"
                  columns="single"
                  items={[
                    {
                      id: "member",
                      label: t("ecommerce.affiliateTeam.teamStructureMember"),
                      value: <TkPrivate>{memberLabel(boundMember)}</TkPrivate>,
                    },
                  ]}
                />
              ) : (
                <TkAlert tone="warning" title={t("ecommerce.affiliateTeam.teamStructureMember")}>
                  {t("ecommerce.affiliateTeam.teamStructureMemberIneligible")}
                </TkAlert>
              )
            ) : members.length === 0 ? (
              <TkAlert
                tone="info"
                actions={
                  <TkButton size="sm" onClick={() => openPanelRoute(ACCOUNT_MEMBERS_ROUTE)}>
                    {t("ecommerce.affiliateTeam.teamStructureOpenMembers")}
                  </TkButton>
                }
              >
                {t("ecommerce.affiliateTeam.regionAdminNoEligibleMembers")}
              </TkAlert>
            ) : (
              <TkChoiceSelect
                label={t("ecommerce.affiliateTeam.teamStructureMember")}
                hint={t("ecommerce.affiliateTeam.regionAdminMemberHint")}
                width="lg"
                value={memberUserId}
                onChange={pickMember}
                searchable
                searchPlaceholder={t("ecommerce.affiliateTeam.teamStructureMemberSearch")}
                placeholder={t("ecommerce.affiliateTeam.teamStructureMemberPlaceholder")}
                options={members.map((member) => ({
                  value: member.userId,
                  label: memberLabel(member),
                  sensitive: true,
                  searchTerms: [member.email, member.name ?? ""],
                }))}
              />
            )}
            <TkField
              label={t("ecommerce.affiliateTeam.teamStructureDisplayName")}
              hint={t("ecommerce.affiliateTeam.teamStructureDisplayNameHint")}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              autoComplete="off"
              width="lg"
            />
            <ShopScopeEditor
              value={scope}
              onChange={setScope}
              allHint={t("ecommerce.affiliateTeam.regionAdminScopeAllHint")}
              specificHint={t("ecommerce.affiliateTeam.regionAdminScopeSpecificHint")}
            />
            <AffiliateStaffPermissionsField
              role="REGION_ADMIN"
              value={permissions}
              onChange={setPermissions}
            />
          </TkFormStack>
        </TkModalBody>
        <TkModalFooter
          cancel={
            <TkButton type="button" onClick={onClose} disabled={saving}>
              {t("common.cancel")}
            </TkButton>
          }
          primary={
            <TkButton
              type="submit"
              variant="primary"
              loading={saving}
              disabled={!canSave || saving}
            >
              {t("common.save")}
            </TkButton>
          }
        />
      </form>
    </Modal>
  );
});
