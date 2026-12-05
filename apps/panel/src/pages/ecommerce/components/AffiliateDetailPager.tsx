import { useTranslation } from "react-i18next";
import { TkPagination } from "../../../components/design-system/index.js";
import { paginationLabels, paginationSummary } from "../../../lib/pattern-labels.js";

/**
 * "start–end of total" summary plus previous/next for one offset-paged result.
 * Navigation is held while a page is loading so requests cannot interleave.
 */
export function AffiliateDetailPager({
  pageIndex,
  pageSize,
  totalRows,
  loading,
  onPageChange,
}: {
  pageIndex: number;
  pageSize: number;
  totalRows: number;
  loading: boolean;
  onPageChange: (pageIndex: number) => void;
}) {
  const { t } = useTranslation();
  const pageCount = Math.max(1, Math.ceil(totalRows / pageSize));
  const page = pageIndex + 1;
  const shown = Math.max(0, Math.min(pageSize, totalRows - pageIndex * pageSize));

  return (
    <TkPagination
      {...paginationLabels(t)}
      summary={paginationSummary(t, { page, pageSize, shown, total: totalRows })}
      page={page}
      pageCount={pageCount}
      loading={loading}
      onPageChange={(next) => onPageChange(next - 1)}
    />
  );
}

/**
 * After a page change, bring the start of the table back into view when the
 * reader has scrolled past it (the pager sits below 50 rows). Measured against
 * the nearest vertical scroller so it works in the page and inside the modal.
 */
export function revealTableStart(frame: HTMLElement | null) {
  if (!frame) return;
  let scroller = frame.parentElement;
  while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) {
    scroller = scroller.parentElement;
  }
  const viewportTop = scroller ? scroller.getBoundingClientRect().top : 0;
  if (frame.getBoundingClientRect().top < viewportTop) frame.scrollIntoView({ block: "start" });
}
