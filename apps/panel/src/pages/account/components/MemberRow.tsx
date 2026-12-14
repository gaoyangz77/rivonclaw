import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkHoverTip,
  TkInteractiveTableRow,
  TkMenu,
  TkPrivate,
  TkText,
  type TkMenuItem,
} from "../../../components/design-system/index.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";
import { hostSupports } from "../../../host/index.js";
import type { AccountMember } from "../hooks/useSubAccounts.js";
import { isBusinessDeveloperMember, isCreatorMember } from "../account-utils.js";
import type { MemberEditTarget } from "../member-edit-target.js";
import type { MemberShopRange } from "../member-shop-range.js";
import { MemberShopRangeCell } from "./MemberShopRangeCell.js";

export interface MemberRowActions {
  onEdit: (memberId: string) => void;
  /** Opens the member form for a member whose Edit opens another dialog (team lead, region admin). */
  onEditSignIn: (memberId: string) => void;
  onToggleDisabled: (memberId: string) => void;
  onDelete: (memberId: string) => void;
  onLoginAs: (memberId: string) => void;
}

export interface MemberRowState {
  /** The plan does not include the team structure, which team-lead and region-admin profiles belong to. */
  profilesLocked: boolean;
  noFreeSlot: boolean;
  savingMember: boolean;
  deletingMember: boolean;
  switchingMemberId: string | null;
}

/**
 * One member of the members table: who, role, shop range, status, date and the row's actions.
 * Hovering or focusing the role shows what it lets the member do.
 */
export function MemberRow({
  member,
  roleLabel,
  roleHint,
  range,
  editTarget,
  actions,
  state,
}: {
  member: AccountMember;
  roleLabel: string;
  /** What the role lets this member do, shown on hover over the role. */
  roleHint: string;
  range: MemberShopRange;
  editTarget: MemberEditTarget;
  actions: MemberRowActions;
  state: MemberRowState;
}) {
  const { t, i18n } = useTranslation();
  const isProfileTarget = editTarget.kind === "TEAM_LEAD" || editTarget.kind === "REGION_ADMIN";
  const editDisabled =
    editTarget.kind === "UNAVAILABLE" || (isProfileTarget && state.profilesLocked);
  const displayName = member.name || member.email;

  // A BD's login, disable and delete are all managed in the BD's own dialog (the generic member
  // API refuses a BD), so a BD row has no menu.
  const menuItems: TkMenuItem[] = isBusinessDeveloperMember(member)
    ? []
    : [
        ...(hostSupports("desktopAuthFlows")
          ? [
              {
                id: "login-as",
                label: t(
                  state.switchingMemberId === member.id ? "common.loading" : "subAccounts.loginAs",
                ),
                disabled: member.disabled || state.switchingMemberId !== null,
                onSelect: () => actions.onLoginAs(member.id),
              },
            ]
          : []),
        ...(isProfileTarget
          ? [
              {
                id: "sign-in-and-role",
                label: t("subAccounts.editSignInAndRole"),
                onSelect: () => actions.onEditSignIn(member.id),
              },
            ]
          : []),
        {
          id: "toggle-disabled",
          label: member.disabled ? t("subAccounts.enable") : t("subAccounts.disable"),
          disabled: state.savingMember || (member.disabled && state.noFreeSlot),
          onSelect: () => actions.onToggleDisabled(member.id),
        },
        {
          id: "delete",
          label: t("common.delete"),
          tone: "danger",
          disabled: state.deletingMember,
          onSelect: () => actions.onDelete(member.id),
        },
      ];

  return (
    <TkInteractiveTableRow
      data-member-id={member.id}
      disabled={editDisabled}
      onActivate={() => actions.onEdit(member.id)}
    >
      <td>
        <strong>
          <TkPrivate>{displayName}</TkPrivate>
        </strong>
        {member.name && (
          <>
            <br />
            <TkText tone="muted" size="supporting">
              <TkPrivate>{member.email}</TkPrivate>
            </TkText>
          </>
        )}
        {editTarget.kind === "UNAVAILABLE" && editTarget.reason === "DEVELOPER_RECORD_MISSING" && (
          <>
            <br />
            <TkText tone="muted" size="supporting">
              {t("subAccounts.developerRecordMissing")}
            </TkText>
          </>
        )}
      </td>
      <td className="tk-v1-table-cell-shrink">
        {roleLabel ? (
          <TkHoverTip label={roleHint} tabIndex={roleHint ? 0 : undefined}>
            <TkBadge tone={isCreatorMember(member) ? "accent" : "neutral"}>{roleLabel}</TkBadge>
          </TkHoverTip>
        ) : (
          t("subAccounts.noRole")
        )}
      </td>
      <td>
        <TkText tone="secondary" size="supporting">
          <MemberShopRangeCell range={range} />
        </TkText>
      </td>
      <td className="tk-v1-table-cell-shrink">
        <TkBadge dot tone={member.disabled ? "neutral" : "success"}>
          {member.disabled ? t("subAccounts.statusDisabled") : t("subAccounts.statusActive")}
        </TkBadge>
      </td>
      <td className="tk-v1-table-cell-shrink">
        {formatLocalizedDate(member.createdAt, i18n.language)}
      </td>
      <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
        <TkCluster gap="sm" justify="end" nowrap>
          <TkButton size="sm" disabled={editDisabled} onClick={() => actions.onEdit(member.id)}>
            {t("common.edit")}
          </TkButton>
          {menuItems.length > 0 && (
            <TkMenu
              label={t("subAccounts.memberActionsLabel", { name: displayName })}
              triggerLabel="···"
              triggerAriaLabel={t("subAccounts.memberActionsLabel", { name: displayName })}
              triggerSize="sm"
              triggerVariant="ghost"
              placement="bottom-end"
              items={menuItems}
            />
          )}
        </TkCluster>
      </td>
    </TkInteractiveTableRow>
  );
}
