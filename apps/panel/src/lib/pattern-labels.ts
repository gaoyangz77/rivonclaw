import i18next, { type TFunction } from "i18next";

/**
 * The words of the shared page-pattern parts (Design System README 6.19), read from
 * `patternParts.*`. Every list and filter row in the Panel takes its labels from here, so a page
 * never names "previous page" or "more filters" itself.
 */

/** Labels of `TkPagination`: spread them onto the part. */
export function paginationLabels(t: TFunction) {
  return {
    label: t("patternParts.pagination.label"),
    previousLabel: t("patternParts.pagination.previous"),
    nextLabel: t("patternParts.pagination.next"),
  };
}

/**
 * The summary of an offset-paged list: the range shown and, when it is known, the total. The
 * numbers are grouped for the current language ("1,234" in English, "1.234" in German), the way
 * every count in the Panel is (`Intl.NumberFormat` with the active i18n language).
 */
export function paginationSummary(
  t: TFunction,
  range: { page: number; pageSize: number; shown: number; total?: number | null },
): string {
  const count = new Intl.NumberFormat(i18next.language);
  const total = range.total == null ? null : count.format(range.total);
  if (range.shown === 0) {
    return total === null
      ? t("patternParts.pagination.rangeNoTotal", { from: count.format(0), to: count.format(0) })
      : t("patternParts.pagination.range", { from: count.format(0), to: count.format(0), total });
  }
  const first = (range.page - 1) * range.pageSize + 1;
  const from = count.format(first);
  const to = count.format(first + range.shown - 1);
  return total === null
    ? t("patternParts.pagination.rangeNoTotal", { from, to })
    : t("patternParts.pagination.range", { from, to, total });
}

/** The page-size control of `TkPagination`, without its value and handler. */
export function paginationPageSizeLabels(t: TFunction) {
  return {
    label: t("patternParts.pagination.pageSize"),
    formatOption: (count: number) => t("patternParts.pagination.pageSizeOption", { count }),
  };
}

/** The jump-to-page control of `TkPagination`. */
export function paginationJumpLabels(t: TFunction) {
  return {
    label: t("patternParts.pagination.jump"),
    submitLabel: t("patternParts.pagination.go"),
  };
}

/** Labels of `TkFilterBar` and its fixed actions. */
export function filterBarLabels(t: TFunction) {
  return {
    label: t("patternParts.filters.label"),
    more: t("patternParts.filters.more"),
    reset: t("patternParts.filters.reset"),
    refresh: t("patternParts.filters.refresh"),
    search: t("patternParts.filters.search"),
  };
}
