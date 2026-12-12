import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkDecisionBundleProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** The small caption above the summary ("Samples in this action"). */
  eyebrow: ReactNode;
  /** One line that sums the bundle up ("5 samples: 3 approve, 2 reject"). */
  summary: ReactNode;
  /** A quiet note at the trailing end of the head: what approving covers. */
  note?: ReactNode;
  /** Content between the head and the rows, for facts that hold for every row. */
  lead?: ReactNode;
  /** `TkDecisionRow`s. */
  children: ReactNode;
}

/**
 * A bordered bundle of decisions that are approved together (README 6.61): a head that says how many
 * and what approving covers, then one `TkDecisionRow` per item. Use it where one action carries
 * several items the seller must see side by side; a plain list of records is `TkItemList`, a table
 * to browse is `TkTableFrame`.
 */
export function TkDecisionBundle({
  eyebrow,
  summary,
  note,
  lead,
  children,
  className,
  ...props
}: TkDecisionBundleProps) {
  return (
    <section className={cx("tk-v1-decision-bundle", className)} {...props}>
      <header className="tk-v1-decision-bundle-head">
        <div>
          <span className="tk-v1-decision-bundle-eyebrow">{eyebrow}</span>
          <strong>{summary}</strong>
        </div>
        {note ? <span className="tk-v1-decision-bundle-note">{note}</span> : null}
      </header>
      {lead}
      <div className="tk-v1-decision-bundle-list">{children}</div>
    </section>
  );
}

export interface TkDecisionRowProps {
  /** The item's position in the bundle, 1-based. */
  index: number;
  /** Who or what is decided on: a product, its ids and its stock. */
  identity: ReactNode;
  /** Why the decision is a rejection; full width under the cells. Omit when there is nothing to say. */
  reason?: ReactNode;
  /** `TkDecisionCell`s: three fit beside the identity. */
  children: ReactNode;
}

/** One item of a `TkDecisionBundle`: its identity on the left, then the cells that decide it. */
export function TkDecisionRow({ index, identity, reason, children }: TkDecisionRowProps) {
  return (
    <article className="tk-v1-decision-row">
      <div className="tk-v1-decision-identity">
        <span className="tk-v1-decision-index">{index}</span>
        <div className="tk-v1-decision-identity-body">{identity}</div>
      </div>
      {children}
      {reason ? <div className="tk-v1-decision-reason">{reason}</div> : null}
    </article>
  );
}

export interface TkDecisionCellProps {
  label: ReactNode;
  /** `signal` the cell the model's call rests on, `history` a cell of past behaviour, `plain` neither. */
  tone?: "plain" | "signal" | "history";
  /** The cell's figure or verdict. */
  value?: ReactNode;
  /** A control or badge shown under the label instead of, or before, a figure. */
  children?: ReactNode;
  /** A quiet line under the cell. */
  detail?: ReactNode;
}

/** One labelled figure of a `TkDecisionRow`. */
export function TkDecisionCell({ label, tone = "plain", value, children, detail }: TkDecisionCellProps) {
  return (
    <div className={cx("tk-v1-decision-cell", tone !== "plain" && `tk-v1-decision-cell-${tone}`)}>
      <span>{label}</span>
      {value != null ? <strong>{value}</strong> : null}
      {children}
      {detail ? <small>{detail}</small> : null}
    </div>
  );
}

/** Quiet inline facts under an identity (ids, the shop): they wrap and keep one size. */
export function TkDecisionFacts({ children }: { children: ReactNode }) {
  return <div className="tk-v1-decision-facts">{children}</div>;
}

/** The reason text of a `TkDecisionRow`: a bold line and an optional explanation. */
export function TkDecisionReason({ title, children }: { title?: ReactNode; children?: ReactNode }) {
  return (
    <>
      {title ? <strong>{title}</strong> : null}
      {children ? <p>{children}</p> : null}
    </>
  );
}

export interface TkDecisionLeadItem {
  /** Stable key. */
  id: string;
  label: ReactNode;
  value: ReactNode;
}

export interface TkDecisionLeadProps extends Omit<HTMLAttributes<HTMLDListElement>, "title"> {
  /** What the strip is about ("Creator performance"). */
  title: ReactNode;
  items: readonly TkDecisionLeadItem[];
}

/**
 * The strip under a bundle's head for facts that hold for every row (the creator's figures), as
 * pass-through `lead` of `TkDecisionBundle`: a title, then each label beside its figure on one
 * wrapping line. Give it an `aria-label` that names the strip.
 */
export function TkDecisionLead({ title, items, className, ...props }: TkDecisionLeadProps) {
  return (
    <dl className={cx("tk-v1-decision-lead", className)} {...props}>
      <span className="tk-v1-decision-lead-title">{title}</span>
      {items.map((item) => (
        <div key={item.id}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
