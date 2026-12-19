import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkSandboxStageProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** The head row: normally a `TkPersonaBadge` with the tryout's status. */
  header: ReactNode;
  /** A column beside the steps (a `TkGuideImage` of the real screen); it drops below when narrow. */
  aside?: ReactNode;
  /** The `TkSandboxStep`s, in the order they happen. */
  children: ReactNode;
}

/**
 * A practice run on sample data (README 6.87): a framed stage with a head row, a column of steps
 * and an optional aside. Nothing in it touches a real shop; the page says so in the header.
 */
export function TkSandboxStage({ header, aside, children, className, ...props }: TkSandboxStageProps) {
  return (
    <div className={cx("tk-v1-sandbox", className)} {...props}>
      <div className="tk-v1-sandbox-header">{header}</div>
      <div className={cx("tk-v1-sandbox-body", aside ? "tk-v1-sandbox-body-aside" : undefined)}>
        <div className="tk-v1-sandbox-steps">{children}</div>
        {aside ? <div className="tk-v1-sandbox-aside">{aside}</div> : null}
      </div>
    </div>
  );
}

/**
 * Who a step belongs to (Dual-Agency Color Rule): `input` what came in (a buyer, a creator; a
 * neutral rail), `ai` what the AI found (AI Teal), `seller` the seller's decision (T Blue),
 * `outcome` how it ended (success).
 */
export type TkSandboxAgency = "input" | "ai" | "seller" | "outcome";

export interface TkSandboxStepProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  agency: TkSandboxAgency;
  /** The step's short heading ("Buyer asks", "Your call"); it names the step's region. */
  label: ReactNode;
  /** A `TkBadge` at the end of the heading row. */
  status?: ReactNode;
  children: ReactNode;
}

/** One step of a sandbox run (README 6.87): a coloured rail, a short heading and its content. */
export function TkSandboxStep({
  agency,
  label,
  status,
  children,
  className,
  ...props
}: TkSandboxStepProps) {
  return (
    <section className={cx("tk-v1-sandbox-step", `tk-v1-sandbox-step-${agency}`, className)} {...props}>
      <div className="tk-v1-sandbox-step-head">
        <span className="tk-v1-sandbox-step-label">{label}</span>
        {status ? <span className="tk-v1-sandbox-step-status">{status}</span> : null}
      </div>
      <div className="tk-v1-sandbox-step-content">{children}</div>
    </section>
  );
}
