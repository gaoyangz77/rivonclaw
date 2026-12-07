import { useEffect, useRef, type ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkStack,
} from "../design-system/index.js";
import "./GuidedCoach.css";

interface GuidedBackButtonProps {
  label: string;
  onClick: () => void;
  "data-testid"?: string;
}

/** Flush-left back link placed in a guided wizard modal header's top-left eyebrow slot. */
export function GuidedBackButton({
  label,
  onClick,
  "data-testid": testId,
}: GuidedBackButtonProps) {
  return (
    <TkButton
      type="button"
      variant="ghost"
      size="sm"
      className="guided-header-back-btn"
      onClick={onClick}
      data-testid={testId}
    >
      {label}
    </TkButton>
  );
}

export interface GuidedCoachCardProps {
  /** Compact progress badge, e.g. "1 / 6" */
  progress: string;
  /** Plain-language heading explaining what this setting controls */
  title: string;
  /** Plain-language explanation of what this setting does and how to choose */
  description: string;
  prevLabel?: string;
  onPrev?: () => void;
  nextLabel: string;
  onNext: () => void;
  skipLabel?: string;
  onSkip?: () => void;
}

interface GuidedFocusProps {
  active: boolean;
  label: string;
  placement?: "top" | "bottom";
  align?: "start" | "end";
  inline?: boolean;
  autoScroll?: boolean;
  className?: string;
  coach?: GuidedCoachCardProps;
  children: ReactNode;
}

/**
 * Non-blocking interactive field highlight for guided onboarding flows.
 * Draws a crisp UI v2 accent ring around the active control with a floating
 * directional cue while keeping the control 100% interactive.
 */
export function GuidedFocus({
  active,
  label,
  placement = "top",
  align = "start",
  inline = false,
  autoScroll = false,
  className = "",
  coach,
  children,
}: GuidedFocusProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active || !autoScroll) return;
    containerRef.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }, [active, autoScroll, label]);

  if (!active) {
    return inline ? <>{children}</> : <div className={className || undefined}>{children}</div>;
  }

  return (
    <div
      ref={containerRef}
      className={[
        "guided-focus",
        "guided-focus-active",
        inline ? "guided-focus-inline" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      data-guided-focus="active"
    >
      <span
        className={[
          "guided-focus-pill",
          "tk-v1-reveal",
          placement === "bottom" ? "guided-focus-pill-bottom" : "guided-focus-pill-top",
          align === "end" ? "guided-focus-pill-end" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-hidden="true"
      >
        {placement === "bottom" ? (
          <ArrowUp size={13} strokeWidth={2.1} className="guided-focus-pill-icon" />
        ) : (
          <ArrowDown size={13} strokeWidth={2.1} className="guided-focus-pill-icon" />
        )}
        <span>{label}</span>
      </span>
      {children}
      {coach ? (
        <div className="guided-coach-card" data-testid="guided-coach-card">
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
