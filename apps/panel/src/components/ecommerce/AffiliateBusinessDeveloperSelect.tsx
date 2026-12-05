import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { TkChoiceSelect, type TkControlWidth } from "../design-system/index.js";
import type { SelectOption } from "../inputs/Select.js";

export const AFFILIATE_BUSINESS_DEVELOPER_ALL_VALUE = "";
export const AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE = "__UNASSIGNED__";
export const AFFILIATE_BUSINESS_DEVELOPER_OWN_VALUE = "__MY_BD__";

type BusinessDeveloperOptionSource = Pick<
  GQL.AffiliateBusinessDeveloper,
  "id" | "displayName" | "creatorDisplayName" | "archivedAt"
>;

interface BusinessDeveloperOptionLabels {
  all: string;
  unassigned: string;
  unassignedDescription: string;
  archived: string;
}

/**
 * Extra search terms for a BD option beyond its label. Every BD dropdown uses
 * this so searching finds a BD by the name Creators see as well as the
 * internal display name, whichever dropdown the user is in.
 */
export function affiliateBusinessDeveloperSearchTerms(developer: {
  creatorDisplayName?: string | null;
}): string[] | undefined {
  return developer.creatorDisplayName ? [developer.creatorDisplayName] : undefined;
}

export function affiliateBusinessDeveloperSelectOptions({
  developers,
  purpose,
  includeAll,
  includeUnassigned,
  labels,
}: {
  developers: readonly BusinessDeveloperOptionSource[];
  purpose: "FILTER" | "ASSIGNMENT";
  includeAll: boolean;
  includeUnassigned: boolean;
  labels: BusinessDeveloperOptionLabels;
}): SelectOption[] {
  const options: SelectOption[] = [];
  if (includeAll) {
    options.push({ value: AFFILIATE_BUSINESS_DEVELOPER_ALL_VALUE, label: labels.all });
  }
  if (includeUnassigned) {
    options.push({
      value: AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE,
      label: labels.unassigned,
      description: labels.unassignedDescription,
    });
  }
  options.push(
    ...developers
      .filter((developer) => purpose === "FILTER" || !developer.archivedAt)
      .slice()
      .sort((left, right) => left.displayName.localeCompare(right.displayName))
      .map((developer) => ({
        value: developer.id,
        label: developer.displayName,
        searchTerms: affiliateBusinessDeveloperSearchTerms(developer),
        badge: developer.archivedAt ? labels.archived : undefined,
        badgeTone: developer.archivedAt ? ("neutral" as const) : undefined,
      })),
  );
  return options;
}

export function AffiliateBusinessDeveloperSelect({
  developers,
  value,
  onChange,
  purpose = "FILTER",
  includeAll = purpose === "FILTER",
  includeUnassigned = false,
  ownOrPublicOnly = false,
  options: optionsOverride,
  label,
  hideLabel,
  width,
  className,
  disabled,
}: {
  developers: readonly BusinessDeveloperOptionSource[];
  value: string;
  onChange: (value: string) => void;
  purpose?: "FILTER" | "ASSIGNMENT";
  includeAll?: boolean;
  includeUnassigned?: boolean;
  /** BD staff filters may select only their authenticated ownership scope or the public pool. */
  ownOrPublicOnly?: boolean;
  /**
   * The exact options to offer, for a login that reads its BDs from somewhere
   * other than the supervisor roster (a team lead or region admin, ADR-112).
   * `developers` is then unused.
   */
  options?: SelectOption[];
  label?: string;
  /** Keep the label as the accessible name without showing it. */
  hideLabel?: boolean;
  /** The control's width; see `TkControlWidth`. */
  width?: TkControlWidth;
  className?: string;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const options = optionsOverride ?? (ownOrPublicOnly
    ? [
        {
          value: AFFILIATE_BUSINESS_DEVELOPER_OWN_VALUE,
          label: t("ecommerce.affiliateWorkspace.myCreatorsFilter"),
        },
        ...(includeUnassigned
          ? [{
              value: AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE,
              label: t("ecommerce.affiliateWorkspace.publicCreatorsFilter"),
            }]
          : []),
      ]
    : affiliateBusinessDeveloperSelectOptions({
        developers,
        purpose,
        includeAll,
        includeUnassigned,
        labels: {
          all: t("ecommerce.affiliateWorkspace.allBusinessDevelopers"),
          unassigned: t("ecommerce.affiliateTeam.aiTeam"),
          unassignedDescription: t("ecommerce.affiliateTeam.aiTeamHint"),
          archived: t("ecommerce.affiliateTeam.archivedStatus"),
        },
      }));

  return (
    <TkChoiceSelect
      label={label ?? t("ecommerce.affiliateWorkspace.businessDeveloperFilter")}
      hideLabel={hideLabel}
      width={width}
      value={value}
      onChange={onChange}
      options={options}
      searchable
      searchPlaceholder={t("ecommerce.affiliateWorkspace.businessDeveloperSearchPlaceholder")}
      className={className}
      disabled={disabled}
    />
  );
}
