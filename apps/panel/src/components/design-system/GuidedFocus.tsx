import { useEffect, useRef, type ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { TkAlert, TkBadge, TkButton, TkStack } from "./Primitives.js";
import { TkCluster } from "./Cluster.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** The coach card under a highlighted control: where the seller is in the tour and what to do next. */
export interface TkGuidedCoachProps {
  /** Compact progress badge, e.g. "1 / 6". */
  progress: string;
  /** What this setting controls, in the seller's words. */
  title: string;
  /** What this setting does and how to choose. */
  description: string;
  prevLabel?: string;
  onPrev?: () => void;
  nextLabel: string;
  onNext: () => void;
  skipLabel?: string;
  onSkip?: () => void;
}

export interface TkGuidedFocusProps {
  /** Draws the ring, the pointer label and the coach card; off, the children render as they are. */
  active: boolean;
  /** The pointer label ("Click here to fill in the recommended target"). */
  label: string;
  /** Which side of the control the pointer label sits on: `top` (default) points down at it, `bottom` points up. */
  placement?: "top" | "bottom";
  /** Which edge of the control the pointer label lines up with. */
  align?: "start" | "end";
  /** The wrapper hugs its content (a button or a chip) instead of filling its row. */
  inline?: boolean;
  /** Scroll the control into view when it becomes active or the label changes. */
  autoScroll?: boolean;
  /** A layout class from the caller (margin, grid placement); never a look. */
  className?: string;
  /** A coach card under the control, for a step-by-step tour. */
  coach?: TkGuidedCoachProps;
  children: ReactNode;
}

/**
 * A guided-tour highlight (README 6.34): a 2px accent ring with a slow glow around the control the
 * seller should use next, a pointer label above or below it, and optionally a coach card with
 * previous / next / skip. It never blocks: the control inside stays fully usable and nothing else on
 * the page is dimmed or covered.
 *
 * The part owns the ring, glow, label and card; the caller owns the labels (props) and which step is
 * active. While `active` is false the children render in a plain wrapper, so a tour can move from
 * control to control without the layout shifting.
 *
 * Tests find the active wrapper by `data-guided-focus="active"` and the card's buttons by
 * `guided-coach-card`, `guided-coach-skip`, `guided-coach-prev` and `guided-coach-next`.
 */
export function TkGuidedFocus({
  active,
  label,
  placement = "top",
  align = "start",
  inline = false,
  autoScroll = false,
  className,
  coach,
  children,
}: TkGuidedFocusProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active || !autoScroll) return;
    containerRef.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }, [active, autoScroll, label]);

  if (!active) {
    return inline ? <>{children}</> : <div className={className || undefined}>{children}</div>;
  }

  const Arrow = placement === "bottom" ? ArrowUp : ArrowDown;

  return (
    <div
      ref={containerRef}
      className={cx("tk-v1-guided-focus", inline && "tk-v1-guided-focus-inline", className)}
      data-guided-focus="active"
    >
      <span
        className="tk-v1-guided-focus-pill tk-v1-reveal"
        data-placement={placement}
        data-align={align}
        aria-hidden="true"
      >
        <Arrow size={13} strokeWidth={2.1} className="tk-v1-guided-focus-pill-icon" />
        <span>{label}</span>
      </span>
      {children}
      {coach ? (
        <div className="tk-v1-guided-focus-coach" data-testid="guided-coach-card">
          <TkAlert tone="info">
            <TkStack gap="sm">
              <TkCluster gap="sm" align="center">
                <TkBadge tone="accent">{coach.progress}</TkBadge>
                <strong>{coach.title}</strong>
              </TkCluster>
              <span>{coach.description}</span>
              <TkCluster gap="sm" align="center" justify="between">
                <div>
                  {coach.onSkip && coach.skipLabel ? (
                    <TkButton
                      type="button"
                      variant="ghost"
                      size="sm"
                      data-testid="guided-coach-skip"
                      onClick={coach.onSkip}
                    >
                      {coach.skipLabel}
                    </TkButton>
                  ) : null}
                </div>
                <TkCluster gap="sm" align="center">
                  {coach.onPrev && coach.prevLabel ? (
                    <TkButton
                      type="button"
                      variant="ghost"
                      size="sm"
                      data-testid="guided-coach-prev"
                      onClick={coach.onPrev}
                    >
                      {coach.prevLabel}
                    </TkButton>
                  ) : null}
                  <TkButton
                    type="button"
                    variant="primary"
                    size="sm"
                    data-testid="guided-coach-next"
                    onClick={coach.onNext}
                  >
                    {coach.nextLabel}
                  </TkButton>
                </TkCluster>
              </TkCluster>
            </TkStack>
          </TkAlert>
        </div>
      ) : null}
    </div>
  );
}
