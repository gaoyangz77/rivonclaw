import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkStepIntroProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  /** One sentence: what the seller decides on this step. */
  children?: ReactNode;
  headingLevel?: 2 | 3;
}

/**
 * The top of one wizard step (README 6.19, form dialog): the step's title and a one-line
 * description. It stands in for hand-drawn "01 / 02" headings and a progress line; the step rail
 * already shows the number. The first `TkFormGroup` after it drops its divider.
 */
export function TkStepIntro({
  title,
  children,
  headingLevel = 3,
  className,
  ...props
}: TkStepIntroProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className={cx("tk-v1-step-intro", className)} {...props}>
      <Heading>{title}</Heading>
      {children ? <p>{children}</p> : null}
    </div>
  );
}
