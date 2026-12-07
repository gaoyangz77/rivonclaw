import type { HTMLAttributes, ReactNode } from "react";
import { AnimatePresence, MotionGlobalConfig } from "motion/react";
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

const STEP_ENTER_TRANSITION = {
  duration: 0.16,
  ease: TK_EASE_EMPHASIZED,
} as const;

const STEP_EXIT_TRANSITION = {
  duration: 0.08,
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
 * Presence transition for multi-step flows and sequential record views (README 6.34): uses a subtle
 * horizontal fade with zero overshoot, keeping total exit+enter within 240ms. When animations are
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
        initial={{ opacity: 0, x: direction * 8 }}
        animate={{ opacity: 1, x: 0, transition: STEP_ENTER_TRANSITION }}
        exit={{ opacity: 0, x: direction * -6, transition: STEP_EXIT_TRANSITION }}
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
