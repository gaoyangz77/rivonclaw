import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkAccessFact {
  label: string;
  value: ReactNode;
}

export interface TkAccessCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** What the seller has or is offered ("Customer service"). */
  title: ReactNode;
  /** The state, as badges beside the title. */
  status?: ReactNode;
  /** Facts about the membership (source, renewal, valid until), as small label and value tiles. */
  facts?: readonly TkAccessFact[];
  /** A sentence under the title or the facts: what the seller can do. */
  note?: ReactNode;
  /** The buttons, at the end of the card. */
  actions?: ReactNode;
  /**
   * `card` (default) is a bordered card of its own. `inline` is a left-edged strip in the warning
   * tone, for the offer shown inside another record (a shop's drawer).
   */
  variant?: "card" | "inline";
  /** Anything else in the card (an error, a modal opened from it). */
  children?: ReactNode;
}

/**
 * What a seller's paid service looks like in a record (README 6.73): the title with its state,
 * the facts, a sentence and the buttons. The shop drawer shows the offer as the `inline` strip
 * and an active membership as the `card`. Not for the plan table (`TkPlanRow`) or the allowance
 * (`TkUsageCard`).
 */
export function TkAccessCard({
  title,
  status,
  facts,
  note,
  actions,
  variant = "card",
  className,
  children,
  ...props
}: TkAccessCardProps) {
  return (
    <div {...props} className={cx("tk-v1-access-card", `tk-v1-access-card-${variant}`, className)}>
      <div className="tk-v1-access-card-head">
        <span className="tk-v1-access-card-title">{title}</span>
        {status ? <div className="tk-v1-access-card-status">{status}</div> : null}
      </div>
      {facts && facts.length > 0 ? (
        <div className="tk-v1-access-card-facts">
          {facts.map((fact) => (
            <div className="tk-v1-access-card-fact" key={fact.label}>
              <span>{fact.label}</span>
              <strong>{fact.value}</strong>
            </div>
          ))}
        </div>
      ) : null}
      {note ? <p className="tk-v1-access-card-note">{note}</p> : null}
      {children}
      {actions ? <div className="tk-v1-access-card-actions">{actions}</div> : null}
    </div>
  );
}

export interface TkQrImageProps {
  /** The code as an image; while it is being made, or when there is none, `placeholder` shows. */
  src?: string | null;
  alt: string;
  /** Words in the code's place ("Loading", "Unavailable"). */
  placeholder: string;
}

/**
 * A payment QR code in a dialog (README 6.73): black on a white tile that stays white in every
 * theme, so a phone can read it, and a same-sized quiet box in its place until it is there.
 */
export function TkQrImage({ src, alt, placeholder }: TkQrImageProps) {
  return src ? (
    <img className="tk-v1-qr-image" src={src} alt={alt} />
  ) : (
    <div className="tk-v1-qr-image tk-v1-qr-image-empty">{placeholder}</div>
  );
}
