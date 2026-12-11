import type { HTMLAttributes, ReactNode } from "react";
import { TkList } from "./Text.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** The channels a pairing flow wears the colour of. Each is a brand token set in tokens.css. */
export type TkQrBrand = "whatsapp";

export interface TkQrPanelProps extends HTMLAttributes<HTMLDivElement> {
  brand?: TkQrBrand;
  children: ReactNode;
}

/**
 * The surface of a device-pairing flow (README 6.62): the head, the QR card, a waiting or error
 * state and the success state all sit in it, tinted with the channel's brand colour. It has the
 * panel's own inset, so children are laid out in a column with the usual gap.
 */
export function TkQrPanel({ brand = "whatsapp", className, children, ...props }: TkQrPanelProps) {
  return (
    <div className={cx("tk-v1-qr-panel", `tk-v1-qr-brand-${brand}`, className)} {...props}>
      {children}
    </div>
  );
}

export interface TkQrCardProps {
  brand?: TkQrBrand;
  /** The QR image; when it is missing the card shows `unavailableLabel` in its place. */
  imageSrc?: string | null;
  imageAlt: string;
  unavailableLabel: string;
  /** What the person does on the phone, in order. */
  steps: readonly string[];
  /** A quiet line under the steps: what happens next. */
  hint?: string;
  /** A pairing code to type instead of scanning. */
  code?: string;
  /** Buttons under the copy (refresh, cancel). */
  actions?: ReactNode;
}

/**
 * The QR code beside the steps to scan it (README 6.62). The code is always black on white, in every
 * theme, so a phone can read it. It stacks under 720px.
 */
export function TkQrCard({
  brand = "whatsapp",
  imageSrc,
  imageAlt,
  unavailableLabel,
  steps,
  hint,
  code,
  actions,
}: TkQrCardProps) {
  return (
    <div className={cx("tk-v1-qr-card", `tk-v1-qr-brand-${brand}`)}>
      <div className="tk-v1-qr-frame">
        {imageSrc ? <img src={imageSrc} alt={imageAlt} /> : <span>{unavailableLabel}</span>}
      </div>
      <div className="tk-v1-qr-copy">
        <TkList ordered>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </TkList>
        {hint ? <small>{hint}</small> : null}
        {code ? <code>{code}</code> : null}
        {actions ? <div className="tk-v1-qr-actions">{actions}</div> : null}
      </div>
    </div>
  );
}

export interface TkQrSuccessProps {
  brand?: TkQrBrand;
  title: string;
  /** Which account was connected. */
  detail?: string;
  action?: ReactNode;
}

/** The pairing worked (README 6.62): a brand-coloured tick, what was connected and the way on. */
export function TkQrSuccess({ brand = "whatsapp", title, detail, action }: TkQrSuccessProps) {
  return (
    <div className={cx("tk-v1-qr-success", `tk-v1-qr-brand-${brand}`)}>
      <span className="tk-v1-qr-success-mark" aria-hidden="true" />
      <strong>{title}</strong>
      {detail ? <span>{detail}</span> : null}
      {action}
    </div>
  );
}

/**
 * A dot with a ring that pulses outward: the flow is waiting for the phone (README 6.62). It is
 * decorative; the text beside it says what is awaited. Reduced motion stops the pulse.
 */
export function TkLiveDot({ brand = "whatsapp" }: { brand?: TkQrBrand }) {
  return <span className={cx("tk-v1-live-dot", `tk-v1-qr-brand-${brand}`)} aria-hidden="true" />;
}
