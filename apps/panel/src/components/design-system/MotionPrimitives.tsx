import { useEffect, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { AnimatePresence, MotionGlobalConfig, type HTMLMotionProps, type Variants } from "motion/react";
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

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export interface TkExitPresence {
  /** Keep the element in the DOM: open, or still playing its exit. */
  present: boolean;
  /** Open is false but the exit is still playing; style it as leaving and make it inert. */
  closing: boolean;
}

/**
 * CSS presence for overlays that cannot render `m` (`Modal`, `TkPopover`, `TkTooltip`, the
 * onboarding drawer): when `open` turns false, keeps the element mounted for `exitMs` so a CSS exit
 * (`[data-state="closed"]`) can play, then unmounts it. Under `prefers-reduced-motion` or skipped
 * animations (Vitest), it unmounts in the same render, so tests and assistive technology never see a
 * closed overlay linger.
 */
export function useTkExitPresence(open: boolean, exitMs: number): TkExitPresence {
  const [lingering, setLingering] = useState(open);
  const instant = exitMs <= 0 || MotionGlobalConfig.skipAnimations || prefersReducedMotion();

  // Adjusting state while rendering (React's documented pattern): an opened overlay is remembered,
  // so the render that closes it can still draw it.
  if (open && !lingering) setLingering(true);

  useEffect(() => {
    if (open || !lingering) return;
    if (instant) {
      setLingering(false);
      return;
    }
    const timer = window.setTimeout(() => setLingering(false), exitMs);
    return () => window.clearTimeout(timer);
  }, [open, lingering, instant, exitMs]);

  if (instant) return { present: open, closing: false };
  return { present: open || lingering, closing: !open && lingering };
}

/** How far a step travels while it fades: enough to read as "next", never a slide. */
const STEP_OFFSET_PX = 12;

const STEP_ENTER_TRANSITION = {
  duration: TK_DURATION.base,
  ease: TK_EASE_EMPHASIZED,
} as const;

const STEP_EXIT_TRANSITION = {
  duration: 0.11,
  ease: TK_EASE_STANDARD,
} as const;

export interface TkStepTransitionProps {
  /** Stable identifier for the current step or panel view. Changing it triggers enter/exit. */
  stepKey: string | number;
  /** Direction of travel: `1` moves forward (leftward), `-1` moves back (rightward). */
  direction?: 1 | -1;
  className?: string;
  children: ReactNode;
}

/**
 * Presence transition for multi-step flows and sequential record views (README 6.34): a 12px
 * horizontal fade with zero overshoot, 110ms out then 180ms in on the emphasized curve (under 300ms). When animations are
 * skipped globally (Vitest / jsdom), renders the active step synchronously without delaying unmount.
 */
export function TkStepTransition({
  stepKey,
  direction = 1,
  className,
  children,
}: TkStepTransitionProps) {
  if (MotionGlobalConfig.skipAnimations) {
    return <div className={cx("tk-v1-step-transition", className)}>{children}</div>;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={stepKey}
        className={cx("tk-v1-step-transition", className)}
        initial={{ opacity: 0, x: direction * STEP_OFFSET_PX }}
        animate={{ opacity: 1, x: 0, transition: STEP_ENTER_TRANSITION }}
        exit={{ opacity: 0, x: direction * -STEP_OFFSET_PX, transition: STEP_EXIT_TRANSITION }}
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}

export interface TkAnimatedQueueProps extends HTMLAttributes<HTMLElement> {
  /** Container element tag; defaults to `div`. */
  as?: "div" | "ul" | "ol";
  /** Whether initial mounted children should animate in (e.g., staggered diagnostic cards). */
  animateInitial?: boolean;
  children: ReactNode;
}

/**
 * Short dynamic queue container (README 6.34; capped at <= 30 items, never for `TkTableFrame` rows).
 * Provides `AnimatePresence mode="popLayout"` so entering, exiting and reordered siblings settle
 * cleanly without visual jumps.
 */
export function TkAnimatedQueue({
  as = "div",
  animateInitial = false,
  className,
  children,
  ...props
}: TkAnimatedQueueProps) {
  const Tag = as;
  if (MotionGlobalConfig.skipAnimations) {
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    );
  }
  return (
    <Tag className={className} {...props}>
      <AnimatePresence mode="popLayout" initial={animateInitial}>
        {children}
      </AnimatePresence>
    </Tag>
  );
}

export interface TkAnimatedQueueItemProps {
  /** Optional index for restrained staggered entrance (delay capped at 240ms total). */
  index?: number;
  /** Animate positional layout shifts when siblings enter or exit. Defaults to `true`. */
  layout?: boolean;
  /** Element tag; match the parent `TkAnimatedQueue`. */
  as?: "div" | "li";
  className?: string;
  children: ReactNode;
}

const STAGGER_STEP_S = 0.035;
const MAX_STAGGER_INDEX = 6;

/**
 * `TkStaggerItem` rhythm: 40ms per index, 8px of travel, and a delay cap that keeps the last item's
 * entrance (delay + 180ms) inside 300ms. Items past the cap arrive together with the last one.
 */
const ENTRANCE_STAGGER_STEP_S = 0.04;
const ENTRANCE_STAGGER_OFFSET_PX = 8;
const ENTRANCE_MAX_DELAY_S = 0.3 - TK_DURATION.base;

/**
 * One item inside a `TkAnimatedQueue`. Uses `layout="position"` so text never stretches while
 * settling, and critically damped `TK_SPRING_SNAPPY` so rapid changes interrupt smoothly.
 */
export function TkAnimatedQueueItem({
  index = 0,
  layout = true,
  as = "div",
  className,
  children,
}: TkAnimatedQueueItemProps) {
  const delay = index > 0 ? Math.min(index, MAX_STAGGER_INDEX) * STAGGER_STEP_S : 0;
  const Component = as === "li" ? m.li : m.div;

  return (
    <Component
      layout={layout ? "position" : false}
      className={className}
      initial={{ opacity: 0, y: 6 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: TK_DURATION.base, ease: TK_EASE_EMPHASIZED, delay },
      }}
      exit={{
        opacity: 0,
        y: -4,
        transition: { duration: TK_DURATION.fast, ease: TK_EASE_STANDARD },
      }}
      transition={{ layout: TK_SPRING_SNAPPY }}
    >
      {children}
    </Component>
  );
}

function defaultTickerFormat(target: number, current: number): string {
  if (!Number.isFinite(current)) return String(target);
  if (Number.isInteger(target)) {
    return Math.round(current).toLocaleString();
  }
  const decimals = String(target).split(".")[1]?.length ?? 1;
  return Number(current.toFixed(decimals)).toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export interface TkNumberTickerProps {
  value: number;
  format?: (value: number) => string;
  durationMs?: number;
  className?: string;
}

/**
 * Tabular numeric counter that eases smoothly via requestAnimationFrame with cubic ease-out.
 * Renders the final formatted value synchronously under reduced motion or skipped animations.
 */
export function TkNumberTicker({
  value,
  format,
  durationMs = 420,
  className,
}: TkNumberTickerProps) {
  const instant =
    MotionGlobalConfig.skipAnimations ||
    prefersReducedMotion() ||
    durationMs <= 0 ||
    !Number.isFinite(value);

  const [displayValue, setDisplayValue] = useState<number>(() => (instant ? value : 0));
  const currentRef = useRef<number>(instant ? value : 0);

  useEffect(() => {
    if (instant) {
      currentRef.current = value;
      setDisplayValue(value);
      return;
    }

    const from = currentRef.current;
    const delta = value - from;
    if (delta === 0) {
      setDisplayValue(value);
      return;
    }

    let frameId = 0;
    let startTime: number | null = null;

    const tick = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - (1 - progress) ** 3;
      const nextValue = progress >= 1 ? value : from + delta * eased;
      currentRef.current = nextValue;
      setDisplayValue(nextValue);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [value, durationMs, instant]);

  const shownValue = instant ? value : displayValue;
  const text = format ? format(shownValue) : defaultTickerFormat(value, shownValue);

  return <span className={cx("tk-v1-number-ticker", className)}>{text}</span>;
}

export interface TkStaggerGroupProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** Semantic wrapper for staggered entrance items (`TkStaggerItem`). */
export function TkStaggerGroup({ className, children, ...props }: TkStaggerGroupProps) {
  return (
    <div className={cx("tk-v1-stagger-group", className)} {...props}>
      {children}
    </div>
  );
}

export interface TkStaggerItemProps extends HTMLAttributes<HTMLDivElement> {
  index?: number;
  children: ReactNode;
}

/**
 * Restrained entrance item (opacity 0 -> 1, y 8 -> 0, 40ms per index; the whole group settles
 * within 300ms).
 * Renders a plain synchronous div when animations are globally skipped.
 */
export function TkStaggerItem({ index = 0, className, children, ...props }: TkStaggerItemProps) {
  if (MotionGlobalConfig.skipAnimations) {
    return (
      <div className={className} {...props}>
        {children}
      </div>
    );
  }

  const delay = Math.min(Math.max(0, index) * ENTRANCE_STAGGER_STEP_S, ENTRANCE_MAX_DELAY_S);

  return (
    <m.div
      {...(props as HTMLMotionProps<"div">)}
      className={className}
      initial={{ opacity: 0, y: ENTRANCE_STAGGER_OFFSET_PX }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: TK_DURATION.base, ease: TK_EASE_EMPHASIZED, delay },
      }}
    >
      {children}
    </m.div>
  );
}

export interface TkStreamingTextProps {
  text: string;
  active?: boolean;
  chunkSize?: number;
  intervalMs?: number;
  onComplete?: () => void;
  className?: string;
}

/**
 * Progressive AI text reveal with an AI Teal vertical caret that disappears when complete.
 * Renders the full text immediately when animations are skipped or reduced motion is active.
 */
export function TkStreamingText({
  text,
  active = true,
  chunkSize = 3,
  intervalMs = 16,
  onComplete,
  className,
}: TkStreamingTextProps) {
  const chars = useMemo(() => Array.from(text), [text]);
  const instant = !active || MotionGlobalConfig.skipAnimations || prefersReducedMotion();
  const [revealedCount, setRevealedCount] = useState<number>(() => (instant ? chars.length : 0));
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!active) {
      setRevealedCount(chars.length);
      return;
    }

    if (instant) {
      setRevealedCount(chars.length);
      onCompleteRef.current?.();
      return;
    }

    if (chars.length === 0) {
      setRevealedCount(0);
      onCompleteRef.current?.();
      return;
    }

    const step = Math.max(1, Math.floor(chunkSize));
    const delay = Math.max(8, intervalMs);
    let current = 0;
    setRevealedCount(0);

    const timer = window.setInterval(() => {
      current = Math.min(chars.length, current + step);
      setRevealedCount(current);
      if (current >= chars.length) {
        window.clearInterval(timer);
        onCompleteRef.current?.();
      }
    }, delay);

    return () => {
      window.clearInterval(timer);
    };
  }, [chars, active, instant, chunkSize, intervalMs]);

  const isStreaming = active && !instant && revealedCount < chars.length;
  const visibleText = instant || revealedCount >= chars.length ? text : chars.slice(0, revealedCount).join("");

  return (
    <span className={className}>
      {visibleText}
      {isStreaming ? <span className="tk-v1-stream-caret" aria-hidden="true" /> : null}
    </span>
  );
}

export type TkTriageExitDirection = "approve" | "reject" | "skip";

export interface TkTriageStackProps {
  itemKey: string | number;
  exitDirection?: TkTriageExitDirection;
  className?: string;
  children: ReactNode;
}

const TRIAGE_CARD_VARIANTS: Variants = {
  enter: {
    opacity: 0,
    y: 10,
    scale: 0.975,
  },
  center: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotate: 0,
    x: 0,
    transition: TK_SPRING_SNAPPY,
  },
  exit: (direction: TkTriageExitDirection = "skip") => {
    if (direction === "approve") {
      return {
        x: 42,
        rotate: 1.5,
        opacity: 0,
        transition: { duration: TK_DURATION.base, ease: TK_EASE_STANDARD },
      };
    }
    if (direction === "reject") {
      return {
        x: -42,
        rotate: -1.5,
        opacity: 0,
        transition: { duration: TK_DURATION.base, ease: TK_EASE_STANDARD },
      };
    }
    return {
      x: -18,
      opacity: 0,
      transition: { duration: TK_DURATION.fast, ease: TK_EASE_STANDARD },
    };
  },
};

/**
 * Single-card animated triage deck (`approve` glides right, `reject` glides left, `skip` shifts
 * subtly). Uses critically damped `TK_SPRING_SNAPPY` and renders synchronously in test runs.
 */
export function TkTriageStack({
  itemKey,
  exitDirection = "skip",
  className,
  children,
}: TkTriageStackProps) {
  if (MotionGlobalConfig.skipAnimations) {
    return (
      <div className={cx("tk-v1-triage-deck", className)}>
        <div className="tk-v1-triage-slot" data-exit-direction={exitDirection}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className={cx("tk-v1-triage-deck", className)}>
      <AnimatePresence mode="popLayout" initial={false} custom={exitDirection}>
        <m.div
          key={itemKey}
          className="tk-v1-triage-slot"
          custom={exitDirection}
          variants={TRIAGE_CARD_VARIANTS}
          initial="enter"
          animate="center"
          exit="exit"
          data-exit-direction={exitDirection}
        >
          {children}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
