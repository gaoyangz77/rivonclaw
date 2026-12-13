import { useState } from "react";
import { PlanRefusalAlert } from "../billing/PlanNotices.js";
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
  defaultStaffPermissions,
  displayNameAfterMemberPick,
  liveParentLeadId,
  memberLabel,
  parentLeadCandidates,
  sameStaffPermissions,
  unboundEligibleMembers,
  type TeamStructure,
} from "./affiliate-team-structure.js";
import type { TeamLeadSaveInput } from "./hooks/useAffiliateTeamStructure.js";
import { AffiliateStaffPermissionsField } from "./AffiliateStaffPermissionsField.js";
import "./AffiliateTeamStructure.css";

/** Where the owner assigns the Team Lead / Region Admin roles to members. */
export const ACCOUNT_MEMBERS_ROUTE = "/account/profile";

/**
 * Creates or edits one team lead profile (ADR-112) and the permissions it holds
 * (ADR-113). Mounted only while open, so
 * the primitive draft below is seeded once from the structure and then belongs
 * to the user until save or cancel. `leadId` is the only thing it keeps from
 * the structure; the profile itself is re-read from the structure each render.
 */
export function AffiliateTeamLeadEditor({
  structure,
  leadId,
  initialMemberUserId,
  saving,
  planRefusal,
  onClose,
  onSave,
}: {
  structure: TeamStructure;
  /** null creates a new lead. */
  leadId: string | null;
  /** Creating only: the member the form starts with, when it is among the members still free. */
  initialMemberUserId?: string;
  saving: boolean;
  /** The last change the plan refused; the editor stays open on a refusal, so it shows it here. */
  planRefusal?: unknown;
  onClose: () => void;
  onSave: (input: TeamLeadSaveInput) => void;
}) {
  const { t } = useTranslation();
  const lead = leadId
    ? (structure.teamLeads.find((candidate) => candidate.id === leadId) ?? null)
    : null;
  const liveLeadIds = new Set(structure.teamLeads.filter((l) => !l.archivedAt).map((l) => l.id));
  const storedParentId = lead ? liveParentLeadId(lead.parentLeadId, liveLeadIds) : null;
  const members = unboundEligibleMembers(structure.eligibleTeamLeadMembers);
  const initialMember = lead
    ? undefined
    : members.find((member) => member.userId === initialMemberUserId);
  const [memberUserId, setMemberUserId] = useState(initialMember?.userId ?? "");
  const [displayName, setDisplayName] = useState(
    lead?.displayName ?? initialMember?.name?.trim() ?? "",
  );
  const [parentLeadId, setParentLeadId] = useState<string>(storedParentId ?? "");
  // A new lead starts on the role default; an existing one on what it holds.
  const [permissions, setPermissions] = useState(
    () => lead?.permissions ?? defaultStaffPermissions("TEAM_LEAD"),
  );

  function pickMember(userId: string) {
    const byId = (id: string) => members.find((member) => member.userId === id);
    setDisplayName((draft) => displayNameAfterMemberPick(draft, byId(memberUserId), byId(userId)));
    setMemberUserId(userId);
  }
  const boundMember = lead
    ? structure.eligibleTeamLeadMembers.find((member) => member.userId === lead.memberUserId)
    : null;
  const parentOptions = parentLeadCandidates(
    structure,
    lead ? { kind: "TEAM_LEAD", id: lead.id } : { kind: "BUSINESS_DEVELOPER" },
  );

  const name = displayName.trim();
  const nameChanged = !lead || name !== lead.displayName;
  const parentChanged = (parentLeadId || null) !== storedParentId;
  const permissionsChanged = !lead || !sameStaffPermissions(permissions, lead.permissions);
  const canSave =
    Boolean(name) &&
    (lead ? nameChanged || parentChanged || permissionsChanged : Boolean(memberUserId));

  const editorTitle = t(
    lead ? "ecommerce.affiliateTeam.teamLeadEditTitle" : "ecommerce.affiliateTeam.teamLeadAddTitle",
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      preventBackdropClose={saving}
      title={editorTitle}
      hideHeader
      size="md"
      padding="none"
    >
      <form
        className="tk-v1-modal-form-shell"
        onSubmit={(event) => {
          event.preventDefault();
          if (!canSave || saving) return;
          onSave({
            id: lead?.id,
            memberUserId: lead ? undefined : memberUserId,
            displayName: name,
            parentLeadId: parentLeadId || null,
            permissions,
            displayNameChanged: nameChanged,
            parentLeadIdChanged: parentChanged,
            permissionsChanged,
          });
        }}
      >
        <TkModalHeader title={editorTitle} />
        <TkModalBody scroll>
          <TkFormStack>
            <PlanRefusalAlert error={planRefusal} />
            {lead ? (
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
                {t("ecommerce.affiliateTeam.teamLeadNoEligibleMembers")}
              </TkAlert>
            ) : (
              <TkChoiceSelect
                label={t("ecommerce.affiliateTeam.teamStructureMember")}
                hint={t("ecommerce.affiliateTeam.teamLeadMemberHint")}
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
            <TkChoiceSelect
              value={parentLeadId}
              onChange={setParentLeadId}
              label={t("ecommerce.affiliateTeam.teamStructureReportsTo")}
              width="lg"
              options={[
                { value: "", label: t("ecommerce.affiliateTeam.teamStructureNoParent") },
                ...parentOptions.map((candidate) => ({
                  value: candidate.id,
                  label: candidate.displayName,
                })),
              ]}
            />
            <AffiliateStaffPermissionsField
              role="TEAM_LEAD"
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
}
