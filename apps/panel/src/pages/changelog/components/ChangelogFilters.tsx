import { useTranslation } from "react-i18next";
import { TkChoiceSelect, TkFilterBar } from "../../../components/design-system/index.js";
import {
  CHANGELOG_AREAS,
  CHANGELOG_AREA_LABEL_KEY,
  CHANGELOG_KINDS,
  changelogFiltersSet,
  NO_CHANGELOG_FILTERS,
  type ChangelogFilters as Filters,
} from "../../../lib/changelog.js";
import { filterBarLabels } from "../../../lib/pattern-labels.js";

/** The three filters of the changelog list: type, page, and whether the viewer reported the problem. */
export function ChangelogFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
}) {
  const { t } = useTranslation();
  const labels = filterBarLabels(t);
  return (
    <TkFilterBar
      label={t("changelog.filters")}
      filters={
        <>
          <TkChoiceSelect
            label={t("changelog.kindLabel")}
            width="sm"
            value={filters.kind}
            onChange={(kind) => onChange({ ...filters, kind: kind as Filters["kind"] })}
            options={[
              { value: "ALL", label: t("changelog.kindAll") },
              ...CHANGELOG_KINDS.map((kind) => ({ value: kind, label: t(`changelog.kind.${kind}`) })),
            ]}
          />
          <TkChoiceSelect
            label={t("changelog.areaLabel")}
            width="sm"
            value={filters.area}
            onChange={(area) => onChange({ ...filters, area: area as Filters["area"] })}
            options={[
              { value: "ALL", label: t("changelog.areaAll") },
              ...CHANGELOG_AREAS.map((area) => ({
                value: area,
                label: t(CHANGELOG_AREA_LABEL_KEY[area]),
              })),
            ]}
          />
          <TkChoiceSelect
            label={t("changelog.sourceLabel")}
            width="sm"
            value={filters.onlyReported ? "REPORTED" : "ALL"}
            onChange={(source) => onChange({ ...filters, onlyReported: source === "REPORTED" })}
            options={[
              { value: "ALL", label: t("changelog.sourceAll") },
              { value: "REPORTED", label: t("changelog.sourceReported") },
            ]}
          />
        </>
      }
      reset={{
        label: labels.reset,
        disabled: !changelogFiltersSet(filters),
        onClick: () => onChange(NO_CHANGELOG_FILTERS),
      }}
    />
  );
}
