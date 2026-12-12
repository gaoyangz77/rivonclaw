import {
  createElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import { useTkExitPresence } from "./MotionPrimitives.js";
import "./tk-v1.css";

/** How long a closing tooltip stays to play its exit; `overlays.css` matches it. */
const TOOLTIP_EXIT_MS = 100;

export type TkTooltipPlacement = "top" | "right" | "bottom" | "left";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

function getTooltipPosition(
  anchor: DOMRect,
  tooltip: DOMRect,
  placement: TkTooltipPlacement,
): Pick<CSSProperties, "top" | "left"> {
  const viewportPadding = 8;
  const gap = 8;
  const positions = {
    top: {
      top: anchor.top - tooltip.height - gap,
      left: anchor.left + (anchor.width - tooltip.width) / 2,
    },
    right: {
      top: anchor.top + (anchor.height - tooltip.height) / 2,
      left: anchor.right + gap,
    },
    bottom: {
      top: anchor.bottom + gap,
      left: anchor.left + (anchor.width - tooltip.width) / 2,
    },
    left: {
      top: anchor.top + (anchor.height - tooltip.height) / 2,
      left: anchor.left - tooltip.width - gap,
    },
  } as const;
  const preferred = positions[placement];
  return {
    top: Math.max(
      viewportPadding,
      Math.min(preferred.top, window.innerHeight - tooltip.height - viewportPadding),
    ),
    left: Math.max(
      viewportPadding,
      Math.min(preferred.left, window.innerWidth - tooltip.width - viewportPadding),
    ),
  };
}

/** Whether an element's own content is cut off (an ellipsis or a line clamp). */
function isClipped(element: HTMLElement): boolean {
  return element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight;
}

export interface TkTooltipOptions {
  /** The tip's text. Nothing opens while it is empty. */
  label: string | null | undefined;
  placement?: TkTooltipPlacement;
  delay?: number;
  /** Open only while the anchor's own content is cut off, as the full text of a truncated value. */
  onlyWhenClipped?: boolean;
  className?: string;
}

export interface TkTooltipAnchorProps {
  ref: (node: HTMLElement | null) => void;
  "aria-describedby"?: string;
  onPointerEnter: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave: (event: PointerEvent<HTMLElement>) => void;
  onFocus: (event: FocusEvent<HTMLElement>) => void;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
}

/**
 * The shared portal tooltip (README 6.8): what to spread on the anchor, and the tip to render
 * beside it. `TkTooltip`, `TkInfoTip` and `TkHoverTip` are built on it; the browser's own `title`
 * bubble is never used, because no token reaches it.
 */
export function useTkTooltip({
  label,
  placement = "top",
  delay = 450,
  onlyWhenClipped = false,
  className,
}: TkTooltipOptions): { anchorProps: TkTooltipAnchorProps; tooltip: ReactNode } {
  const tooltipId = useId();
  const anchorRef = useRef<HTMLElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<CSSProperties>({
    top: 0,
    left: 0,
    visibility: "hidden",
  });
  const enabled = Boolean(label);

  const close = useCallback(() => {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    openTimerRef.current = null;
    setOpen(false);
  }, []);

  const canOpen = useCallback(() => {
    if (!enabled) return false;
    const anchor = anchorRef.current;
    return !onlyWhenClipped || (anchor !== null && isClipped(anchor));
  }, [enabled, onlyWhenClipped]);

  const openAfterDelay = useCallback(() => {
    if (!canOpen()) return;
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    openTimerRef.current = setTimeout(() => setOpen(true), delay);
  }, [canOpen, delay]);

  const openNow = useCallback(() => {
    if (canOpen()) setOpen(true);
  }, [canOpen]);

  const updatePosition = useCallback(() => {
    if (!anchorRef.current || !tooltipRef.current) return;
    setPosition({
      ...getTooltipPosition(
        anchorRef.current.getBoundingClientRect(),
        tooltipRef.current.getBoundingClientRect(),
        placement,
      ),
      visibility: "visible",
    });
  }, [placement]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const frame = requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, close]);

  // A label that empties while the tip is open (privacy mode turned on) closes it.
  useEffect(() => {
    if (!enabled) close();
  }, [enabled, close]);

  useEffect(() => close, [close]);

  const presence = useTkExitPresence(open && enabled, TOOLTIP_EXIT_MS);

  return {
    anchorProps: {
      ref: (node) => {
        anchorRef.current = node;
      },
      "aria-describedby": open && enabled ? tooltipId : undefined,
      onPointerEnter: openAfterDelay,
      onPointerLeave: close,
      onFocus: openNow,
      onBlur: close,
    },
    tooltip:
      presence.present && label
        ? createPortal(
            <div
              ref={tooltipRef}
              id={tooltipId}
              className={cx(
                "tk-v1-tooltip",
                anchorRef.current?.closest('[aria-modal="true"]') && "tk-v1-overlay-modal-child",
                className,
              )}
              data-state={presence.closing ? "closed" : "open"}
              data-side={placement}
              style={position}
              role="tooltip"
            >
              {label}
            </div>,
            document.body,
          )
        : null,
  };
}

type AnchorEventProps<T extends HTMLElement> = {
  "aria-describedby"?: string;
  onPointerEnter?: (event: PointerEvent<T>) => void;
  onPointerLeave?: (event: PointerEvent<T>) => void;
  onFocus?: (event: FocusEvent<T>) => void;
  onBlur?: (event: FocusEvent<T>) => void;
};

/**
 * The tooltip anchor props merged with an element's own: its forwarded ref, its own pointer and
 * focus handlers and its own `aria-describedby` keep working beside the tip's.
 */
export function mergeTooltipAnchor<T extends HTMLElement>(
  anchor: TkTooltipAnchorProps,
  own: AnchorEventProps<T>,
  forwardedRef?: Ref<T>,
) {
  return {
    ref: (node: T | null) => {
      anchor.ref(node);
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) (forwardedRef as { current: T | null }).current = node;
    },
    "aria-describedby":
      [own["aria-describedby"], anchor["aria-describedby"]].filter(Boolean).join(" ") || undefined,
    onPointerEnter: (event: PointerEvent<T>) => {
      own.onPointerEnter?.(event);
      anchor.onPointerEnter(event);
    },
    onPointerLeave: (event: PointerEvent<T>) => {
      own.onPointerLeave?.(event);
      anchor.onPointerLeave(event);
    },
    onFocus: (event: FocusEvent<T>) => {
      own.onFocus?.(event);
      anchor.onFocus(event);
    },
    onBlur: (event: FocusEvent<T>) => {
      own.onBlur?.(event);
      anchor.onBlur(event);
    },
  };
}

type TkHoverTipElement =
  | "span"
  | "strong"
  | "small"
  | "em"
  | "div"
  | "p"
  | "td"
  | "dd"
  | "time"
  | "h2"
  | "h3"
  | "code";

export interface TkHoverTipProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** The tip's text. Empty renders the element alone. */
  label: string | null | undefined;
  /** The element to render; defaults to `span`. */
  as?: TkHoverTipElement;
  /** Show the tip only while the element's text is cut off: the full text of a truncated value. */
  onlyWhenClipped?: boolean;
  placement?: TkTooltipPlacement;
  /** For `as="time"`. */
  dateTime?: string;
  /** None for an element that is only a target (a drag handle named by `aria-label`). */
  children?: ReactNode;
}

/**
 * Text with a tip on hover: the full value of a truncated cell, the exact time behind a relative
 * one, the id behind a name. It replaces the native `title` attribute everywhere (README 6.8);
 * `native-title` in `scripts/check-panel-architecture.mjs` rejects that attribute.
 */
export function TkHoverTip({
  label,
  as = "span",
  onlyWhenClipped,
  placement,
  children,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: TkHoverTipProps) {
  const { anchorProps, tooltip } = useTkTooltip({ label, placement, onlyWhenClipped });
  return (
    <>
      {createElement(
        as,
        {
          ...props,
          ...mergeTooltipAnchor(anchorProps, {
            "aria-describedby": props["aria-describedby"],
            onPointerEnter,
            onPointerLeave,
            onFocus,
            onBlur,
          }),
        },
        children,
      )}
      {tooltip}
    </>
  );
}

/**
 * For a component that spreads HTML attributes onto one element: takes `title` out of them and
 * shows it in the shared tooltip instead of the browser's bubble. Returns the remaining attributes
 * with the anchor wired in (the caller's own pointer and focus handlers still run) and the tooltip
 * to render beside the element. With no `title` it shows nothing.
 */
export function useTitleAsTooltip<
  T extends HTMLElement,
  P extends AnchorEventProps<T> & { title?: string },
>(props: P, forwardedRef?: Ref<T>, options: Omit<TkTooltipOptions, "label"> = {}) {
  const { title, onPointerEnter, onPointerLeave, onFocus, onBlur, ...rest } = props;
  const { anchorProps, tooltip } = useTkTooltip({ ...options, label: title });
  return {
    props: {
      ...rest,
      ...mergeTooltipAnchor(
        anchorProps,
        { "aria-describedby": props["aria-describedby"], onPointerEnter, onPointerLeave, onFocus, onBlur },
        forwardedRef,
      ),
    },
    tooltip,
  };
}
