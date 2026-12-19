import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/**
 * Who acts (README 6.86, Dual-Agency Color Rule): `ai` an AI specialist, ringed in AI Teal;
 * `seller` the seller or a teammate, ringed in T Blue.
 */
export type TkPersonaAgency = "ai" | "seller";

function PersonaPortrait({
  src,
  size,
  agency,
}: {
  src: string;
  size: "sm" | "md" | "lg";
  agency: TkPersonaAgency;
}) {
  return (
    <span
      className={cx(
        "tk-v1-persona-portrait",
        `tk-v1-persona-portrait-${size}`,
        `tk-v1-persona-portrait-${agency}`,
      )}
      aria-hidden="true"
    >
      <img src={src} alt="" loading="lazy" decoding="async" />
    </span>
  );
}

export interface TkPersonaBadgeProps extends Omit<HTMLAttributes<HTMLDivElement>, "role" | "title"> {
  /** The portrait (an imported asset). It is decorative; `name` is what a screen reader hears. */
  src: string;
  name: ReactNode;
  /** The job title under the name. */
  title?: ReactNode;
  /** `sm` 28px (a drawer row), `md` 40px (a panel head), `lg` 56px (a hero). */
  size?: "sm" | "md" | "lg";
  agency?: TkPersonaAgency;
  /** A `TkBadge` at the end of the row (on duty, next step). */
  status?: ReactNode;
}

/** A specialist as a portrait, a name and a job title in one row (README 6.86). */
export function TkPersonaBadge({
  src,
  name,
  title,
  size = "md",
  agency = "ai",
  status,
  className,
  ...props
}: TkPersonaBadgeProps) {
  return (
    <div className={cx("tk-v1-persona", `tk-v1-persona-${size}`, className)} {...props}>
      <PersonaPortrait src={src} size={size} agency={agency} />
      <span className="tk-v1-persona-copy">
        <strong className="tk-v1-persona-name">{name}</strong>
        {title ? <span className="tk-v1-persona-title">{title}</span> : null}
      </span>
      {status ? <span className="tk-v1-persona-status">{status}</span> : null}
    </div>
  );
}

export interface TkPersonaCardProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title" | "name" | "children" | "onSelect"> {
  src: string;
  name: ReactNode;
  title: ReactNode;
  /** One plain sentence: what this specialist takes off the seller's plate. */
  summary: ReactNode;
  /** A `TkBadge` under the summary (tried, recommended). */
  status?: ReactNode;
  /** The chosen card of a group: an AI Teal ring and `aria-pressed`. */
  selected?: boolean;
  agency?: TkPersonaAgency;
  onSelect: () => void;
}

/**
 * A specialist the seller can pick (README 6.86): a large portrait, name, job title and one
 * sentence, as one toggle button. A group of them is a goal picker; the page names the group.
 */
export function TkPersonaCard({
  src,
  name,
  title,
  summary,
  status,
  selected = false,
  agency = "ai",
  onSelect,
  className,
  type = "button",
  ...props
}: TkPersonaCardProps) {
  return (
    <button
      {...props}
      type={type}
      className={cx("tk-v1-persona-card", `tk-v1-persona-card-${agency}`, className)}
      aria-pressed={selected}
      data-selected={selected ? "true" : undefined}
      onClick={onSelect}
    >
      <PersonaPortrait src={src} size="lg" agency={agency} />
      <span className="tk-v1-persona-card-copy">
        <strong className="tk-v1-persona-name">{name}</strong>
        <span className="tk-v1-persona-title">{title}</span>
        <span className="tk-v1-persona-card-summary">{summary}</span>
        {status ? <span className="tk-v1-persona-card-status">{status}</span> : null}
      </span>
    </button>
  );
}

export interface TkPersonaNoteProps extends Omit<HTMLAttributes<HTMLDivElement>, "role"> {
  src: string;
  name: ReactNode;
  agency?: TkPersonaAgency;
  /** What the specialist says, one or two short sentences. */
  children: ReactNode;
  /** One action under the words (a `TkButton`). */
  action?: ReactNode;
}

/**
 * A specialist speaking to the seller (README 6.86): a small portrait beside a tinted note in
 * their voice, optionally with one action. Used for a guide's next hint and a welcome line.
 */
export function TkPersonaNote({
  src,
  name,
  agency = "ai",
  children,
  action,
  className,
  ...props
}: TkPersonaNoteProps) {
  return (
    <div className={cx("tk-v1-persona-note", `tk-v1-persona-note-${agency}`, className)} {...props}>
      <PersonaPortrait src={src} size="md" agency={agency} />
      <div className="tk-v1-persona-note-body">
        <strong className="tk-v1-persona-name">{name}</strong>
        <div className="tk-v1-persona-note-text">{children}</div>
        {action ? <div className="tk-v1-persona-note-action">{action}</div> : null}
      </div>
    </div>
  );
}
