import { useEffect, useRef, type ReactNode } from "react";
import "./GuidedCoach.css";

interface GuidedFocusProps {
  active: boolean;
  label: string;
  placement?: "top" | "bottom";
  align?: "start" | "end";
  inline?: boolean;
  autoScroll?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Non-blocking interactive field highlight for guided onboarding flows.
 * Draws an animated primary ring around the active control with a floating
 * directional cue while keeping the control 100% clickable.
 */
export function GuidedFocus({
  active,
  label,
  placement = "top",
  align = "start",
  inline = false,
  autoScroll = false,
  className = "",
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
          placement === "bottom" ? "guided-focus-pill-bottom" : "guided-focus-pill-top",
          align === "end" ? "guided-focus-pill-end" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-hidden="true"
      >
        <span>👉</span>
        <span>{label}</span>
      </span>
      {children}
    </div>
  );
}
