import { useEffect, useState, type HTMLAttributes, type ReactNode } from "react";
import { AlertCircle, Check, Clock } from "lucide-react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkSignalTraceState =
  | "idle"
  | "thinking"
  | "acting"
  | "awaiting_approval"
  | "complete"
  | "failed";

export interface TkSignalTraceProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** One of the six documented AI interaction states (README 7). */
  state: TkSignalTraceState;
  /** Explicit status or verb ("Checking orders and logistics"). */
  label: ReactNode;
  /** Optional supporting detail (active tool name, reason, or recovery guidance). */
  detail?: ReactNode;
  /** Optional measurable progress ("2 / 5"), rendered in tabular figures. */
  progress?: ReactNode;
  /** Decision buttons for `awaiting_approval` or recovery actions for `failed`. */
  actions?: ReactNode;
  /** Compact inline density for panel headers or tight banners. */
  compact?: boolean;
  /**
   * Milliseconds the `complete` state holds its green confirmation before settling into a calm
   * neutral surface (README 7). Defaults to 900; pass `0` to stay emphasized.
   */
  autoCalmMs?: number;
}

/**
 * The shared AI signal system (README 6.32 & 7): replaces generic spinners and decorative sparkles
 * with a disciplined signal trace and explicit verb labels across all six AI lifecycle states.
 */
export function TkSignalTrace({
  state,
  label,
  detail,
  progress,
  actions,
  compact = false,
  autoCalmMs = 900,
  className,
  ...props
}: TkSignalTraceProps) {
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (state !== "complete") {
      setSettled(false);
      return;
    }
    if (autoCalmMs <= 0) {
      setSettled(false);
      return;
    }
    setSettled(false);
    const timer = setTimeout(() => {
      setSettled(true);
    }, autoCalmMs);
    return () => clearTimeout(timer);
  }, [state, autoCalmMs]);

  const isFailed = state === "failed";
  const isWaiting = state === "awaiting_approval";
  const isLive = state === "thinking" || state === "acting";

  return (
    <div
      className={cx(
        "tk-v1-signal-trace",
        `tk-v1-signal-trace-${state}`,
        compact && "tk-v1-signal-trace-compact",
        settled && state === "complete" && "tk-v1-signal-trace-settled",
        className,
      )}
      role={isFailed ? "alert" : "status"}
      aria-live={isFailed ? "assertive" : "polite"}
      aria-busy={isLive || undefined}
      data-state={state}
      data-settled={settled && state === "complete" ? "true" : undefined}
      {...props}
    >
      {state === "thinking" ? <span className="tk-v1-signal-trace-line" aria-hidden="true" /> : null}

      <span className="tk-v1-signal-trace-mark" aria-hidden="true">
        {state === "complete" ? (
          <Check size={14} strokeWidth={2.25} />
        ) : state === "failed" ? (
          <AlertCircle size={14} strokeWidth={2} />
        ) : isWaiting ? (
          <Clock size={14} strokeWidth={2} />
        ) : (
          <span className="tk-v1-signal-trace-dot" />
        )}
      </span>

      <span className="tk-v1-signal-trace-copy">
        <span className="tk-v1-signal-trace-head">
          <strong className="tk-v1-signal-trace-label">{label}</strong>
          {progress ? <span className="tk-v1-signal-trace-progress">{progress}</span> : null}
        </span>
        {detail ? <span className="tk-v1-signal-trace-detail">{detail}</span> : null}
      </span>

      {actions ? <span className="tk-v1-signal-trace-actions">{actions}</span> : null}
    </div>
  );
}
