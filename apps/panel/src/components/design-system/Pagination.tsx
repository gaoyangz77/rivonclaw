import { useId, useState, type HTMLAttributes, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Select } from "../inputs/Select.js";
import { TkButton, TkIconButton } from "./Primitives.js";
import "./tk-v1.css";
import { TkHoverTip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkPaginationPageSize {
  /** Accessible name of the select ("Rows per page"). */
  label: string;
  value: number;
  options: readonly number[];
  /** How one option reads ("20 per page"), in the product language. */
  formatOption: (size: number) => string;
  onChange: (size: number) => void;
}

export interface TkPaginationJump {
  /** Accessible name of the page input ("Go to page"). */
  label: string;
  /** The button that goes ("Go"). */
  submitLabel: string;
}

export interface TkPaginationProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Accessible name of the navigation ("Review pages"). */
  label: string;
  /**
   * The range and total at the start, formatted by the caller ("1–20 of 143"). A cursor list
   * that knows no total says what it shows ("Showing 25").
   */
  summary: ReactNode;
  /** The current page, counted from 1. */
  page: number;
  /** How many pages there are; omit when the total is unknown (cursor paging). */
  pageCount?: number;
  /**
   * Whether a next page exists. Required when `pageCount` is omitted; when both are given it
   * wins, for a source whose count is an estimate.
   */
  hasNext?: boolean;
  onPageChange: (page: number) => void;
  previousLabel: string;
  nextLabel: string;
  /** A page is loading: navigation waits, so requests cannot interleave. */
  loading?: boolean;
  disabled?: boolean;
  /** Only where a list can be long. */
  pageSize?: TkPaginationPageSize;
  /** Only where a list can be long, and only with a known `pageCount`. */
  jump?: TkPaginationJump;
  /** Compact single-row layout for narrow sidebars/panes. */
  compact?: boolean;
}

/**
 * The one pagination control (README 6.19), placed in the panel footer: the range and total at the
 * start, previous and next at the end, with an optional page size and jump-to-page. Serves both
 * offset paging (`pageCount`) and cursor paging (`hasNext`, no total).
 */
export function TkPagination({
  label,
  summary,
  page,
  pageCount,
  hasNext,
  onPageChange,
  previousLabel,
  nextLabel,
  loading = false,
  disabled = false,
  pageSize,
  jump,
  compact = false,
  className,
  ...props
}: TkPaginationProps) {
  const jumpId = useId();
  const [jumpDraft, setJumpDraft] = useState("");
  if (pageCount === undefined && hasNext === undefined) {
    throw new Error("TkPagination needs pageCount (offset paging) or hasNext (cursor paging).");
  }
  if (jump && pageCount === undefined) {
    throw new Error("TkPagination jump-to-page needs a known pageCount.");
  }
  const inert = disabled || loading;
  const canPrevious = page > 1;
  const canNext = hasNext ?? page < (pageCount ?? 0);

  return (
    <nav
      aria-label={label}
      aria-busy={loading || undefined}
      className={cx("tk-v1-pagination", compact && "tk-v1-pagination-compact", className)}
      {...props}
    >
      <TkHoverTip
        className="tk-v1-pagination-summary"
        aria-live="polite"
        label={typeof summary === "string" ? summary : undefined}
        onlyWhenClipped
      >
        {summary}
      </TkHoverTip>
      <div className="tk-v1-pagination-controls">
        {pageSize ? (
          <Select
            size="compact"
            className="tk-v1-pagination-size"
            ariaLabel={pageSize.label}
            value={String(pageSize.value)}
            options={pageSize.options.map((size) => ({
              value: String(size),
              label: pageSize.formatOption(size),
            }))}
            disabled={inert}
            onChange={(value) => pageSize.onChange(Number(value))}
          />
        ) : null}
        {jump && pageCount !== undefined ? (
          <form
            className="tk-v1-pagination-jump"
            // A page past either end is taken to that end rather than refused with a browser bubble.
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              const target = Number.parseInt(jumpDraft, 10);
              setJumpDraft("");
              if (!Number.isFinite(target)) return;
              const clamped = Math.min(Math.max(target, 1), Math.max(pageCount, 1));
              if (clamped !== page) onPageChange(clamped);
            }}
          >
            <label className="tk-v1-label-hidden" htmlFor={jumpId}>
              {jump.label}
            </label>
            <span className="tk-v1-input-shell tk-v1-pagination-jump-shell">
              <input
                id={jumpId}
                className="tk-v1-input"
                type="number"
                inputMode="numeric"
                min={1}
                max={pageCount}
                placeholder={String(page)}
                value={jumpDraft}
                disabled={inert}
                onChange={(event) => setJumpDraft(event.target.value)}
              />
            </span>
            <TkButton size="sm" type="submit" disabled={inert || jumpDraft === ""}>
              {jump.submitLabel}
            </TkButton>
          </form>
        ) : null}
        <TkIconButton
          size="sm"
          label={previousLabel}
          disabled={inert || !canPrevious}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft strokeWidth={1.75} aria-hidden="true" />
        </TkIconButton>
        <TkIconButton
          size="sm"
          label={nextLabel}
          disabled={inert || !canNext}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight strokeWidth={1.75} aria-hidden="true" />
        </TkIconButton>
      </div>
    </nav>
  );
}
