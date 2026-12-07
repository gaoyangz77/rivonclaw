import { Children, useId, useState, type FormEvent, type HTMLAttributes, type ReactNode } from "react";
import { ChevronDown, RotateCcw, RefreshCw, Search } from "lucide-react";
import { TkCollapsible } from "./Collapsible.js";
import { TkButton, TkIconButton } from "./Primitives.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** Most filters a filter bar shows in its row (README 6.19); the rest go behind "more filters". */
export const TK_FILTER_BAR_MAX_FILTERS = 3;

export interface TkFilterBarAction {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export interface TkFilterBarMoreFilters {
  /** The disclosure's label ("More filters"). */
  label: string;
  /** The filters it reveals, each with its own `width`. */
  content: ReactNode;
  /** How many of the hidden filters are set; shown on the disclosure so a set filter is never out of sight. */
  activeCount?: number;
  /** Controlled open state; omit to let the bar keep it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface TkFilterBarProps extends Omit<HTMLAttributes<HTMLElement>, "onSubmit"> {
  /** Accessible name of the bar ("Filter reviews"). */
  label: string;
  /**
   * `embedded` (default) is a structure piece of a `TkPanel padding="none"`: it owns its inset and
   * abuts the header above and the table below. `standalone` carries its own surface, for a
   * dashboard where the bar sits straight on the page.
   */
  variant?: "embedded" | "standalone";
  /** The search field, normally a `TkField type="search" width="lg"`. */
  search?: ReactNode;
  /** At most three filters (`md`; a date range is two `sm` fields), in the order they read. */
  filters?: ReactNode;
  /** Further filters, revealed below the row. */
  moreFilters?: TkFilterBarMoreFilters;
  /** Clears every filter. Shown as a ghost button with a reset icon. */
  reset?: TkFilterBarAction;
  /** Reloads the list with the same filters. Shown as an icon button; `loading` spins it. */
  refresh?: TkFilterBarAction;
  /**
   * Only for a query that is slow or costly: the one primary "Search" button at the trailing end.
   * The bar then becomes a form, so Enter in any of its fields runs the search too. Without it,
   * filters apply as they change.
   */
  submit?: TkFilterBarAction;
}

/**
 * The filter row of a list page or a dashboard (README 6.19): search, up to three filters, a
 * "more filters" disclosure, and the trailing reset / refresh / search actions. Controls keep the
 * width they were given; the row wraps, it never stretches a control to fill the line.
 */
export function TkFilterBar({
  label,
  variant = "embedded",
  search,
  filters,
  moreFilters,
  reset,
  refresh,
  submit,
  className,
  ...props
}: TkFilterBarProps) {
  const moreId = useId();
  const [ownOpen, setOwnOpen] = useState(false);
  const filterCount = Children.toArray(filters).length;
  if (filterCount > TK_FILTER_BAR_MAX_FILTERS) {
    throw new Error(
      `TkFilterBar shows at most ${TK_FILTER_BAR_MAX_FILTERS} filters in its row (got ${filterCount}); put the rest in moreFilters.`,
    );
  }

  const moreOpen = moreFilters?.open ?? ownOpen;
  const setMoreOpen = (open: boolean) => {
    if (moreFilters?.open === undefined) setOwnOpen(open);
    moreFilters?.onOpenChange?.(open);
  };
  const hasActions = Boolean(reset || refresh || submit);

  const content = (
    <>
      <div className="tk-v1-filter-bar-row">
        {search}
        {filters}
        {moreFilters ? (
          <TkButton
            variant="ghost"
            className={cx("tk-v1-filter-bar-more-toggle", moreOpen && "is-open")}
            aria-expanded={moreOpen}
            aria-controls={moreId}
            onClick={() => setMoreOpen(!moreOpen)}
            leadingIcon={<ChevronDown size={15} strokeWidth={1.75} aria-hidden="true" />}
          >
            {moreFilters.label}
            {moreFilters.activeCount ? (
              <span className="tk-v1-filter-bar-more-count">{moreFilters.activeCount}</span>
            ) : null}
          </TkButton>
        ) : null}
        {hasActions ? (
          <div className="tk-v1-filter-bar-actions">
            {reset ? (
              <TkButton
                variant="ghost"
                leadingIcon={<RotateCcw size={15} strokeWidth={1.75} aria-hidden="true" />}
                disabled={reset.disabled}
                loading={reset.loading}
                onClick={reset.onClick}
              >
                {reset.label}
              </TkButton>
            ) : null}
            {refresh ? (
              <TkIconButton
                label={refresh.label}
                disabled={refresh.disabled}
                loading={refresh.loading}
                onClick={refresh.onClick}
              >
                <RefreshCw strokeWidth={1.75} aria-hidden="true" />
              </TkIconButton>
            ) : null}
            {submit ? (
              <TkButton
                variant="primary"
                type="submit"
                leadingIcon={<Search size={15} strokeWidth={1.75} aria-hidden="true" />}
                disabled={submit.disabled}
                loading={submit.loading}
              >
                {submit.label}
              </TkButton>
            ) : null}
          </div>
        ) : null}
      </div>
      {moreFilters ? (
        <TkCollapsible id={moreId} open={moreOpen} className="tk-v1-filter-bar-more-region">
          <div className="tk-v1-filter-bar-more">{moreFilters.content}</div>
        </TkCollapsible>
      ) : null}
    </>
  );

  const rootClass = cx("tk-v1-filter-bar", `tk-v1-filter-bar-${variant}`, className);

  if (submit) {
    return (
      <form
        role="search"
        aria-label={label}
        className={rootClass}
        noValidate
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          if (submit.disabled || submit.loading) return;
          submit.onClick();
        }}
        {...(props as HTMLAttributes<HTMLFormElement>)}
      >
        {content}
      </form>
    );
  }

  return (
    <div role="search" aria-label={label} className={rootClass} {...(props as HTMLAttributes<HTMLDivElement>)}>
      {content}
    </div>
  );
}
