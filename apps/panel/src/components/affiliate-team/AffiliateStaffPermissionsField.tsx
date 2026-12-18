import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkCheckbox,
  TkCluster,
  TkFormGroup,
  TkFormStack,
  TkText,
} from "../design-system/index.js";
import {
  AFFILIATE_STAFF_PERMISSIONS,
  staffPermissionsForRole,
  toggleStaffPermission,
  type StaffProfileRole,
} from "./affiliate-team-structure.js";
import "./AffiliateTeamStructure.css";

/** Translation keys of one permission: its checkbox label, its hint and its short tree label. */
const PERMISSION_COPY: Record<
  GQL.AffiliateStaffPermission,
  { label: string; hint: string; short: string }
> = {
  [GQL.AffiliateStaffPermission.View]: {
    label: "ecommerce.affiliateTeam.permissionView",
    hint: "ecommerce.affiliateTeam.permissionViewHint",
    short: "ecommerce.affiliateTeam.permissionViewShort",
  },
  [GQL.AffiliateStaffPermission.Operate]: {
    label: "ecommerce.affiliateTeam.permissionOperate",
    hint: "ecommerce.affiliateTeam.permissionOperateHint",
    short: "ecommerce.affiliateTeam.permissionOperateShort",
  },
  [GQL.AffiliateStaffPermission.Allocate]: {
    label: "ecommerce.affiliateTeam.permissionAllocate",
    hint: "ecommerce.affiliateTeam.permissionAllocateHint",
    short: "ecommerce.affiliateTeam.permissionAllocateShort",
  },
  [GQL.AffiliateStaffPermission.Campaign]: {
    label: "ecommerce.affiliateTeam.permissionCampaign",
    hint: "ecommerce.affiliateTeam.permissionCampaignHint",
    short: "ecommerce.affiliateTeam.permissionCampaignShort",
  },
  [GQL.AffiliateStaffPermission.Analytics]: {
    label: "ecommerce.affiliateTeam.permissionAnalytics",
    hint: "ecommerce.affiliateTeam.permissionAnalyticsHint",
    short: "ecommerce.affiliateTeam.permissionAnalyticsShort",
  },
};

/**
 * The permission checkboxes of a staff profile (ADR-113, ADR-118), shared by the
 * team lead and region admin editors; the role decides which ones exist. The value is a primitive draft the editor
 * owns; `OPERATE` and `VIEW` are coupled here so the draft is never a set the
 * Backend would refuse.
 */
export function AffiliateStaffPermissionsField({
  role,
  value,
  onChange,
  disabled = false,
}: {
  role: StaffProfileRole;
  value: readonly GQL.AffiliateStaffPermission[];
  onChange: (next: GQL.AffiliateStaffPermission[]) => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <TkFormGroup
      title={t("ecommerce.affiliateTeam.permissionsLabel")}
      description={t("ecommerce.affiliateTeam.permissionsHint")}
    >
      <TkFormStack gap="sm">
        {staffPermissionsForRole(role).map((permission) => (
          <div key={permission}>
            <TkCheckbox
              label={t(PERMISSION_COPY[permission].label)}
              checked={value.includes(permission)}
              onChange={(checked) => onChange(toggleStaffPermission(value, permission, checked))}
              disabled={disabled}
            />
            <TkText tone="muted" size="supporting" as="p">
              {t(PERMISSION_COPY[permission].hint)}
            </TkText>
          </div>
        ))}
      </TkFormStack>
    </TkFormGroup>
  );
}

/** A profile's permissions as short labels, for the tree and the region admin list. */
export function AffiliateStaffPermissionBadges({
  permissions,
}: {
  permissions: readonly GQL.AffiliateStaffPermission[];
}) {
  const { t } = useTranslation();
  const held = AFFILIATE_STAFF_PERMISSIONS.filter((permission) => permissions.includes(permission));
  return (
    <TkCluster gap="sm">
      {held.length === 0 ? (
        <TkBadge tone="neutral">{t("ecommerce.affiliateTeam.permissionNoneShort")}</TkBadge>
      ) : (
        held.map((permission) => (
          <TkBadge key={permission} tone="neutral">
            {t(PERMISSION_COPY[permission].short)}
          </TkBadge>
        ))
      )}
    </TkCluster>
  );
}
