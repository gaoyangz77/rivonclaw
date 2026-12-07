/**
 * Motion presets of Design System v1.2 (README 5.7), for the few primitives that animate through
 * `motion` instead of CSS: shared indicators (`layoutId`), presence (enter / exit) and short
 * layout queues. Everything else moves in CSS on the `--tk-v1-duration-*` / `--tk-v1-ease-*`
 * tokens, which carry the same numbers.
 *
 * Product code never imports `motion` itself (the `motion-boundary` rule in
 * `scripts/check-panel-architecture.mjs`); it composes the primitives that use these presets.
 * Components render `m.*` from `motion/react-m` under the app's `<LazyMotion strict>`; the full
 * `motion.*` component is never used.
 */

/** Durations in seconds: fast (hover, press, toggle), base (tab, state, disclosure), slow (panel, queue). */
export const TK_DURATION = {
  fast: 0.12,
  base: 0.18,
  slow: 0.24,
} as const;

/** `cubic-bezier(.2, 0, 0, 1)`: every state change. */
export const TK_EASE_STANDARD = [0.2, 0, 0, 1] as const;

/** `cubic-bezier(.16, 1, .3, 1)`: something entering (a toast, the next step). */
export const TK_EASE_EMPHASIZED = [0.16, 1, 0.3, 1] as const;

/**
 * The container spring: critically damped (`bounce: 0`, so it never overshoots) and settling in the
 * base duration. Queues, cards and anything with a surface use it: it can be interrupted mid-flight
 * and simply heads for the new target; it never wobbles.
 */
export const TK_SPRING_SNAPPY = {
  type: "spring",
  bounce: 0,
  visualDuration: TK_DURATION.base,
} as const;

/**
 * The indicator spring: a small, quick overshoot (`bounce: 0.16`) that settles in 220ms. Only small
 * indicators and toggles take it (the `TkTabs` and `TkSegmented` indicator, the sidebar's current
 * marker); a container, a card or a table row never does.
 */
export const TK_SPRING_LIVELY = {
  type: "spring",
  bounce: 0.16,
  visualDuration: 0.22,
} as const;

export const TK_TRANSITION_FAST = {
  duration: TK_DURATION.fast,
  ease: TK_EASE_STANDARD,
} as const;

export const TK_TRANSITION_BASE = {
  duration: TK_DURATION.base,
  ease: TK_EASE_STANDARD,
} as const;

export const TK_TRANSITION_ENTER = {
  duration: TK_DURATION.base,
  ease: TK_EASE_EMPHASIZED,
} as const;

export const TK_TRANSITION_SLOW = {
  duration: TK_DURATION.slow,
  ease: TK_EASE_STANDARD,
} as const;

/** Most items a `layout` queue may animate (README 5.7): longer lists are tables, which never take `layout`. */
export const TK_LAYOUT_QUEUE_LIMIT = 30;
