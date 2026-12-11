import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { CircleAlert, CircleCheck, TriangleAlert, X } from "lucide-react";
import { AnimatePresence, LazyMotion, MotionConfig, MotionGlobalConfig, domMax } from "motion/react";
import * as m from "motion/react-m";
import {
  TK_DURATION,
  TK_EASE_EMPHASIZED,
  TK_EASE_STANDARD,
  TK_SPRING_SNAPPY,
} from "./motion.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkToastTone = "success" | "error" | "warning" | "ai";

export interface TkToastAction {
  label: string;
  onClick: () => void;
}

export interface TkToastRecord {
  key: number;
  message: string;
  tone: TkToastTone;
  description?: string;
  action?: TkToastAction;
  durationMs: number;
  closeLabel: string;
}

function ToastIcon({ tone }: { tone: TkToastTone }) {
  if (tone === "error") return <CircleAlert size={16} strokeWidth={2} />;
  if (tone === "warning") return <TriangleAlert size={16} strokeWidth={2} />;
  if (tone === "ai") return <span className="tk-v1-toast-ai-dot" aria-hidden="true" />;
  return <CircleCheck size={16} strokeWidth={2} />;
}

interface TkToastItemProps {
  toast: TkToastRecord;
  onDismiss: (key: number) => void;
}

export function TkToastItem({ toast, onDismiss }: TkToastItemProps) {
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(toast.durationMs);
  const startedAtRef = useRef(0);

  useEffect(() => {
    if (paused) return;
    if (remainingRef.current <= 0) {
      onDismiss(toast.key);
      return;
    }
    startedAtRef.current = Date.now();
    const timer = setTimeout(() => {
      remainingRef.current = 0;
      onDismiss(toast.key);
    }, remainingRef.current);

    return () => {
      clearTimeout(timer);
      if (startedAtRef.current > 0) {
        const elapsed = Date.now() - startedAtRef.current;
        remainingRef.current = Math.max(0, remainingRef.current - elapsed);
        startedAtRef.current = 0;
      }
    };
  }, [paused, toast.key, onDismiss]);

  const isError = toast.tone === "error";
  const progressStyle = {
    "--_tk-toast-duration": `${toast.durationMs}ms`,
  } as CSSProperties;

  const content = (
    <>
      <span className="tk-v1-toast-icon" aria-hidden="true">
        <ToastIcon tone={toast.tone} />
      </span>
      <span className="tk-v1-toast-copy">
        <strong className="tk-v1-toast-message">{toast.message}</strong>
        {toast.description ? (
          <span className="tk-v1-toast-description">{toast.description}</span>
        ) : null}
      </span>
      {toast.action ? (
        <button
          type="button"
          className="tk-v1-toast-action"
          onClick={() => {
            toast.action?.onClick();
            onDismiss(toast.key);
          }}
        >
          {toast.action.label}
        </button>
      ) : null}
      <button
        type="button"
        className="tk-v1-toast-close"
        aria-label={toast.closeLabel}
        onClick={() => onDismiss(toast.key)}
      >
        <X size={14} strokeWidth={2} aria-hidden="true" />
      </button>
      <span
        className="tk-v1-toast-progress"
        data-paused={paused ? "true" : undefined}
        style={progressStyle}
        aria-hidden="true"
      />
    </>
  );

  const sharedProps = {
    className: cx("tk-v1-toast", `tk-v1-toast-${toast.tone}`, "toast", `toast-${toast.tone}`),
    role: isError ? ("alert" as const) : ("status" as const),
    "aria-live": isError ? ("assertive" as const) : ("polite" as const),
    "aria-atomic": true as const,
    "data-tone": toast.tone,
    "data-paused": paused ? "true" : undefined,
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onFocusCapture: () => setPaused(true),
    onBlurCapture: () => setPaused(false),
  };

  if (MotionGlobalConfig.skipAnimations) {
    return <div {...sharedProps}>{content}</div>;
  }

  return (
    <m.div
      {...sharedProps}
      layout="position"
      initial={{ opacity: 0, y: -8, scale: 0.985 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: TK_DURATION.base, ease: TK_EASE_EMPHASIZED },
      }}
      exit={{
        opacity: 0,
        y: -6,
        scale: 0.985,
        transition: { duration: TK_DURATION.fast, ease: TK_EASE_STANDARD },
      }}
      transition={{ layout: TK_SPRING_SNAPPY }}
    >
      {content}
    </m.div>
  );
}

export interface TkToastViewportProps {
  toasts: readonly TkToastRecord[];
  onDismiss: (key: number) => void;
}

/**
 * Portal-hosted toast stack (README 6.35): caps visible toasts at 3, pauses countdown on hover or
 * keyboard focus, supports an optional action (Undo / View) and animates stack shifts cleanly.
 */
export function TkToastViewport({ toasts, onDismiss }: TkToastViewportProps) {
  if (toasts.length === 0 && MotionGlobalConfig.skipAnimations) return null;

  return createPortal(
    <div className="tk-v1-toast-viewport" data-testid="tk-toast-viewport">
      {MotionGlobalConfig.skipAnimations ? (
        toasts.map((toast) => <TkToastItem key={toast.key} toast={toast} onDismiss={onDismiss} />)
      ) : (
        // ToastProvider mounts this viewport in main.tsx, above the shell's motion root in App.tsx.
        // Without its own LazyMotion an `m` element has no renderer and keeps its `initial` style,
        // which left every toast invisible at opacity 0.
        <LazyMotion features={domMax} strict>
          <MotionConfig reducedMotion="user">
            <AnimatePresence mode="popLayout" initial={false}>
              {toasts.map((toast) => (
                <TkToastItem key={toast.key} toast={toast} onDismiss={onDismiss} />
              ))}
            </AnimatePresence>
          </MotionConfig>
        </LazyMotion>
      )}
    </div>,
    document.body,
  );
}
