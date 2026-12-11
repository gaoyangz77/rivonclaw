import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

interface TkActionCardCommon {
  /** A 18px icon; the card draws the tile around it. */
  icon?: ReactNode;
  title: ReactNode;
  /** One or two sentences that say what the card does. */
  description: ReactNode;
  /** A `TkBadge` that says where the card stands (done, recommended, read-only). */
  status?: ReactNode;
  /** Extra content between the description and the action (a short checklist, a reassurance). */
  body?: ReactNode;
  /** The recommended card of a group: accent border, usually with a primary action. */
  emphasis?: "primary";
  /** Finished: a quiet fill and no shadow. */
  state?: "done";
}

/** A card with ONE action button (or none) in its foot. */
export interface TkActionCardStaticProps
  extends TkActionCardCommon, Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  interactive?: false;
  /** Heading level of the title. Use 4 inside a section that already has a level-3 heading. */
  headingLevel?: 3 | 4;
  /** The action: normally a single `TkButton`. */
  children?: ReactNode;
}

/** The whole card is one button (a choice or an example to try); it has no foot action. */
export interface TkActionCardInteractiveProps
  extends TkActionCardCommon, Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title" | "children"> {
  interactive: true;
  onClick: () => void;
  /** The action is running: the card is disabled and announces `aria-busy`. */
  busy?: boolean;
}

export type TkActionCardProps = TkActionCardStaticProps | TkActionCardInteractiveProps;

/**
 * A card with an icon, a title, a description, an optional status badge and one action. In a group
 * of equal choices every action is secondary; the recommended card carries `emphasis="primary"` and
 * the primary button. `interactive` turns the whole card into one button for choices and examples.
 * All visible text arrives through props.
 */
export function TkActionCard(props: TkActionCardProps) {
  if (props.interactive) {
    const {
      interactive: _interactive,
      icon,
      title,
      description,
      status,
      body,
      emphasis,
      state,
      busy = false,
      className,
      disabled,
      type = "button",
      ...rest
    } = props;
    return (
      <button
        {...rest}
        type={type}
        className={cx("tk-v1-action-card", "tk-v1-action-card-interactive", className)}
        data-emphasis={emphasis}
        data-state={state}
        disabled={disabled || busy}
        aria-busy={busy || undefined}
      >
        {icon ? <span className="tk-v1-action-card-icon">{icon}</span> : null}
        <span className="tk-v1-action-card-copy">
          <span className="tk-v1-action-card-title-row">
            <span className="tk-v1-action-card-title">{title}</span>
            {status}
          </span>
          <span className="tk-v1-action-card-description">{description}</span>
          {body}
        </span>
        <ChevronRight className="tk-v1-action-card-go" size={18} aria-hidden="true" />
      </button>
    );
  }
  const {
    interactive: _interactive,
    icon,
    title,
    description,
    status,
    body,
    emphasis,
    state,
    headingLevel = 3,
    className,
    children,
    ...rest
  } = props;
  const Heading = headingLevel === 4 ? "h4" : "h3";
  return (
    <div
      {...rest}
      className={cx("tk-v1-action-card", className)}
      data-emphasis={emphasis}
      data-state={state}
    >
      <div className="tk-v1-action-card-head">
        {icon ? <span className="tk-v1-action-card-icon">{icon}</span> : null}
        <div className="tk-v1-action-card-copy">
          <Heading className="tk-v1-action-card-title">{title}</Heading>
          <p className="tk-v1-action-card-description">{description}</p>
        </div>
        {status}
      </div>
      {body ? <div className="tk-v1-action-card-body">{body}</div> : null}
      {children ? <div className="tk-v1-action-card-foot">{children}</div> : null}
    </div>
  );
}
