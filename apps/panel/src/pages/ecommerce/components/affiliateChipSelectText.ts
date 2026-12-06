import type { TFunction } from "i18next";

/**
 * The lines `TkChipSelect` leaves to its caller, worded once for the creator filter bar and the
 * approval rule form: nothing to pick from, how many are picked (only where a caller passes the
 * "matches all" wording), and picked ids that are no longer among the options.
 */
export function affiliateChipSelectText(
  t: TFunction,
  {
    options,
    selectedIds,
    noneSelectedLabel,
  }: {
    options: ReadonlyArray<{ id: string }>;
    selectedIds: readonly string[];
    /** What an empty selection means, for example "matches all". Omit for no summary line. */
    noneSelectedLabel?: string;
  },
) {
  const knownIds = new Set(options.map((option) => option.id));
  const unknownCount = selectedIds.filter((id) => !knownIds.has(id)).length;
  return {
    emptyLabel: t("ecommerce.affiliateWorkspace.policies.noSelectableOptions"),
    summary: noneSelectedLabel
      ? selectedIds.length === 0
        ? noneSelectedLabel
        : t("ecommerce.affiliateWorkspace.policies.selectedCount", { count: selectedIds.length })
      : undefined,
    warning:
      unknownCount > 0
        ? t("ecommerce.affiliateWorkspace.policies.unknownSelectedCount", { count: unknownCount })
        : undefined,
  };
}
