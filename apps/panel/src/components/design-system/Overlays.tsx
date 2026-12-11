import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import { CircleHelp } from "lucide-react";
import { Modal, type ModalProps, type ModalSize } from "../modals/Modal.js";
import { ModalDismissContext } from "../modals/modal-dismiss-context.js";
import {
  TkButton,
  TkIconButton,
  TkTabs,
  type TkButtonSize,
  type TkButtonVariant,
  type TkTabsProps,
} from "./Primitives.js";
import { TkSteps, type TkStepsProps } from "./Steps.js";
import { useTkExitPresence } from "./MotionPrimitives.js";

/** How long a closing popover, menu or tooltip stays to play its exit; `overlays.css` matches it. */
const OVERLAY_EXIT_MS = 100;

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

function isModalChild(anchor: HTMLElement | null): boolean {
  return Boolean(anchor?.closest('[aria-modal="true"]'));
}

export type TkOverlayPlacement =
  | "bottom-start"
  | "bottom-end"
  | "top-start"
  | "top-end"
  | "right-start"
  | "right-end"
  | "left-start"
  | "left-end";
export type TkTooltipPlacement = "top" | "right" | "bottom" | "left";

export interface TkOverlayTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref: (node: HTMLButtonElement | null) => void;
  "data-state"?: "open" | "closed";
}

export interface TkPopoverProps {
  trigger: (props: TkOverlayTriggerProps) => ReactNode;
  children: ReactNode;
  label: string;
  placement?: TkOverlayPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  role?: "dialog" | "menu" | "navigation";
  contentRef?: Ref<HTMLDivElement>;
}

function getOverlayPosition(
  anchor: DOMRect,
  panel: DOMRect,
  placement: TkOverlayPlacement,
): Pick<CSSProperties, "top" | "left"> {
  const viewportPadding = 8;
  const gap = 8;
  const placeBeside = placement.startsWith("right") || placement.startsWith("left");
  if (placeBeside) {
    const placeRight = placement.startsWith("right");
    const alignEnd = placement.endsWith("end");
    const preferredLeft = placeRight ? anchor.right + gap : anchor.left - panel.width - gap;
    const alternateLeft = placeRight ? anchor.left - panel.width - gap : anchor.right + gap;
    const fitsPreferred = placeRight
      ? preferredLeft + panel.width <= window.innerWidth - viewportPadding
      : preferredLeft >= viewportPadding;
    const unclampedLeft = fitsPreferred ? preferredLeft : alternateLeft;
    const unclampedTop = alignEnd ? anchor.bottom - panel.height : anchor.top;
    return {
      top: Math.max(
        viewportPadding,
        Math.min(unclampedTop, window.innerHeight - panel.height - viewportPadding),
      ),
      left: Math.max(
        viewportPadding,
        Math.min(unclampedLeft, window.innerWidth - panel.width - viewportPadding),
      ),
    };
  }
  const placeAbove = placement.startsWith("top");
  const alignEnd = placement.endsWith("end");
  const preferredTop = placeAbove ? anchor.top - panel.height - gap : anchor.bottom + gap;
  const alternateTop = placeAbove ? anchor.bottom + gap : anchor.top - panel.height - gap;
  const fitsPreferred = placeAbove
    ? preferredTop >= viewportPadding
    : preferredTop + panel.height <= window.innerHeight - viewportPadding;
  const unclampedTop = fitsPreferred ? preferredTop : alternateTop;
  const unclampedLeft = alignEnd ? anchor.right - panel.width : anchor.left;

  return {
    top: Math.max(
      viewportPadding,
      Math.min(unclampedTop, window.innerHeight - panel.height - viewportPadding),
    ),
    left: Math.max(
      viewportPadding,
      Math.min(unclampedLeft, window.innerWidth - panel.width - viewportPadding),
    ),
  };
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

export interface TkTooltipProps {
  label: string;
  trigger: (props: TkOverlayTriggerProps) => ReactNode;
  placement?: TkTooltipPlacement;
  delay?: number;
  className?: string;
}

/** Portal tooltip for clipped, scrollable, or layered navigation surfaces. */
export function TkTooltip({
  label,
  trigger,
  placement = "top",
  delay = 450,
  className,
}: TkTooltipProps) {
  const tooltipId = useId();
  const anchorRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<CSSProperties>({
    top: 0,
    left: 0,
    visibility: "hidden",
  });

  const close = useCallback(() => {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    openTimerRef.current = null;
    setOpen(false);
  }, []);

  const openAfterDelay = useCallback(() => {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    openTimerRef.current = setTimeout(() => setOpen(true), delay);
  }, [delay]);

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

  useEffect(() => close, [close]);

  const triggerNode = trigger({
    ref: (node) => {
      anchorRef.current = node;
    },
    type: "button",
    "aria-describedby": open ? tooltipId : undefined,
    onPointerEnter: openAfterDelay,
    onPointerLeave: close,
    onFocus: () => setOpen(true),
    onBlur: close,
  });
  const presence = useTkExitPresence(open, OVERLAY_EXIT_MS);

  return (
    <>
      {triggerNode}
      {presence.present &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            className={cx(
              "tk-v1-tooltip",
              isModalChild(anchorRef.current) && "tk-v1-overlay-modal-child",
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
        )}
    </>
  );
}

/** Accessible help affordance backed by the shared portal tooltip. */
export function TkInfoTip({
  label,
  ariaLabel,
  placement = "top",
  className,
}: {
  label: string;
  /** The button's accessible name when it must say what the tip is about ("Reference range: ..."); defaults to `label`. */
  ariaLabel?: string;
  placement?: TkTooltipPlacement;
  className?: string;
}) {
  return (
    <TkTooltip
      label={label}
      placement={placement}
      trigger={(props) => (
        <button {...props} className={cx("tk-v1-info-tip", className)} aria-label={ariaLabel ?? label}>
          <CircleHelp size={15} strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}
    />
  );
}

export function TkPopover({
  trigger,
  children,
  label,
  placement = "bottom-start",
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  role = "dialog",
  contentRef,
}: TkPopoverProps) {
  const panelId = useId();
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [position, setPosition] = useState<CSSProperties>({
    top: 0,
    left: 0,
    visibility: "hidden",
  });
  const isOpen = open ?? internalOpen;

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (open === undefined) setInternalOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [onOpenChange, open],
  );

  const updatePosition = useCallback(() => {
    if (!anchorRef.current || !panelRef.current) return;
    const nextPosition = getOverlayPosition(
      anchorRef.current.getBoundingClientRect(),
      panelRef.current.getBoundingClientRect(),
      placement,
    );
    setPosition({ ...nextPosition, visibility: "visible" });
  }, [placement]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const frame = requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    // Content that grows or shrinks while open (a disclosed list) moves the clamped position too.
    const observer =
      typeof ResizeObserver === "undefined" || !panelRef.current
        ? undefined
        : new ResizeObserver(updatePosition);
    if (observer && panelRef.current) observer.observe(panelRef.current);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      observer?.disconnect();
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;
    const captureEscape = isModalChild(anchorRef.current) && role !== "navigation";
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (anchorRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      if (captureEscape) event.stopPropagation();
      setOpen(false);
      anchorRef.current?.focus();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, captureEscape);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, captureEscape);
    };
  }, [isOpen, role, setOpen]);

  const triggerNode = trigger({
    ref: (node) => {
      anchorRef.current = node;
    },
    type: "button",
    "aria-haspopup": role === "menu" ? "menu" : role === "dialog" ? "dialog" : undefined,
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? panelId : undefined,
    "data-state": isOpen ? "open" : "closed",
    onClick: () => setOpen(!isOpen),
  });

  const placementSide = placement.split("-")[0];
  const presence = useTkExitPresence(isOpen, OVERLAY_EXIT_MS);

  return (
    <>
      {triggerNode}
      {presence.present &&
        createPortal(
          <div
            ref={(node) => {
              panelRef.current = node;
              assignRef(contentRef, node);
            }}
            id={panelId}
            className={cx(
              "tk-v1-popover",
              isModalChild(anchorRef.current) && "tk-v1-overlay-modal-child",
              className,
            )}
            data-state={presence.closing ? "closed" : "open"}
            data-side={placementSide}
            style={position}
            role={role}
            aria-label={label}
            aria-hidden={presence.closing || undefined}
            inert={presence.closing || undefined}
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  );
}

export interface TkMenuActionItem {
  type?: "item";
  id: string;
  label: string;
  description?: string;
  shortcut?: string;
  leadingIcon?: ReactNode;
  tone?: "default" | "danger";
  disabled?: boolean;
  /**
   * Marks the item as the chosen one of a set (the current language, the current theme): it is read
   * as a checked radio item and shown in the accent tint. Leave it out for an action.
   */
  selected?: boolean;
  onSelect: () => void;
}

export interface TkMenuSeparator {
  type: "separator";
  id: string;
}

export type TkMenuItem = TkMenuActionItem | TkMenuSeparator;

export function TkMenu({
  label,
  triggerLabel,
  triggerAriaLabel,
  triggerIcon,
  items,
  placement = "bottom-start",
  triggerVariant = "secondary",
  triggerSize = "md",
}: {
  label: string;
  triggerLabel: ReactNode;
  /** Names the trigger for assistive technology when its visible label is a glyph or icon. */
  triggerAriaLabel?: string;
  /** An icon in place of the label: the trigger becomes a `TkIconButton` named by `triggerLabel`. */
  triggerIcon?: ReactNode;
  items: TkMenuItem[];
  placement?: TkOverlayPlacement;
  triggerVariant?: TkButtonVariant;
  triggerSize?: TkButtonSize;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      menuRef.current
        ?.querySelector<HTMLButtonElement>("[role^='menuitem']:not(:disabled)")
        ?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  function handleMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const menuItems = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>("[role^='menuitem']:not(:disabled)") ??
        [],
    );
    if (!menuItems.length) return;
    const currentIndex = Math.max(
      0,
      menuItems.indexOf(document.activeElement as HTMLButtonElement),
    );
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % menuItems.length;
    if (event.key === "ArrowUp")
      nextIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = menuItems.length - 1;
    if (event.key === "Tab") {
      setOpen(false);
      return;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    menuItems[nextIndex]?.focus();
  }

  return (
    <TkPopover
      label={label}
      placement={placement}
      open={open}
      onOpenChange={setOpen}
      role="menu"
      className="tk-v1-menu"
      contentRef={menuRef}
      trigger={(props) =>
        triggerIcon ? (
          <TkIconButton
            {...props}
            label={triggerAriaLabel ?? (typeof triggerLabel === "string" ? triggerLabel : label)}
            ref={(node) => {
              props.ref(node);
              triggerRef.current = node;
            }}
            variant={triggerVariant === "link" ? "ghost" : triggerVariant}
            size={triggerSize}
          >
            {triggerIcon}
          </TkIconButton>
        ) : (
          <TkButton
            {...props}
            aria-label={triggerAriaLabel}
            ref={(node) => {
              props.ref(node);
              triggerRef.current = node;
            }}
            variant={triggerVariant}
            size={triggerSize}
          >
            {triggerLabel}
          </TkButton>
        )
      }
    >
      <div onKeyDown={handleMenuKeyDown}>
        {items.map((item) => {
          if (item.type === "separator") {
            return <div key={item.id} className="tk-v1-menu-separator" role="separator" />;
          }
          return (
            <button
              key={item.id}
              type="button"
              role={item.selected === undefined ? "menuitem" : "menuitemradio"}
              aria-checked={item.selected}
              className={cx(
                "tk-v1-menu-item",
                item.tone === "danger" && "is-danger",
                item.selected && "is-selected",
              )}
              disabled={item.disabled}
              onClick={() => {
                item.onSelect();
                setOpen(false);
                requestAnimationFrame(() => triggerRef.current?.focus());
              }}
            >
              {item.leadingIcon && <span className="tk-v1-menu-icon">{item.leadingIcon}</span>}
              <span className="tk-v1-menu-copy">
                <strong>{item.label}</strong>
                {item.description && <small>{item.description}</small>}
              </span>
              {item.shortcut && <kbd>{item.shortcut}</kbd>}
            </button>
          );
        })}
      </div>
    </TkPopover>
  );
}

export interface TkModalProps extends Omit<ModalProps, "className" | "portal"> {
  className?: string;
  /** Compatibility-only: design-system modals always render in the document portal. */
  portal?: true;
}

/** Dialog width from the shared scale (README 6.19); see `TkModalProps.size`. */
export type TkModalSize = ModalSize;

/**
 * A dialog always sits on the size scale (README 6.19): without a `size` it is `md`, the short
 * form. Only a caller that still passes the deprecated pixel `maxWidth` keeps that width.
 */
export function TkModal({ className, portal: _portal, size, maxWidth, ...props }: TkModalProps) {
  const resolvedSize = size ?? (maxWidth === undefined ? "md" : undefined);
  return <Modal {...props} size={resolvedSize} maxWidth={maxWidth} portal className={className} />;
}

export interface TkModalHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /**
   * A record's identifying facts under its title: status badges and copyable ids (README 6.19,
   * record detail). Each child is one item of a wrapping row; put a label and its value in one
   * element. Not for prose, which is `description`.
   */
  meta?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  /**
   * The header draws the dialog's close button itself, after `actions`, when it sits in a `Modal`
   * that allows one. Pass `false` only for a header that is not the dialog's top bar.
   */
  closeButton?: boolean;
}

/**
 * The only owner of modal header geometry. Mirrors `TkPanelHeader`'s API and DOM
 * shape so a hand-rolled `.modal-header` div can be swapped for it directly.
 *
 * Pair it with `TkModal padding="none"`; the header carries its own inset, so a
 * padded modal would inset it twice. `headingLevel` defaults to 2 because a modal
 * title is the dialog's top heading, matching `Modal`'s own `.modal-title`.
 */
export function TkModalHeader({
  title,
  description,
  meta,
  eyebrow,
  actions,
  headingLevel = 2,
  closeButton = true,
  className,
  ...props
}: TkModalHeaderProps) {
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  const dismiss = useContext(ModalDismissContext);
  const showClose = closeButton && dismiss !== null && !dismiss.hideCloseButton;

  return (
    <header className={cx("tk-v1-modal-header", className)} {...props}>
      <div className="tk-v1-modal-header-copy">
        {eyebrow ? <span className="tk-v1-modal-eyebrow">{eyebrow}</span> : null}
        <Heading>{title}</Heading>
        {description ? <p>{description}</p> : null}
        {meta ? <div className="tk-v1-modal-header-meta">{meta}</div> : null}
      </div>
      {actions || showClose ? (
        <div className="tk-v1-modal-header-actions">
          {actions}
          {showClose ? (
            <button
              type="button"
              className="modal-close-btn"
              aria-label={dismiss.closeLabel}
              onClick={dismiss.onClose}
            >
              ×
            </button>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}

/**
 * The tabs of a record detail (README 6.19): a band of its own between `TkModalHeader` and
 * `TkModalBody`, so the tabs stay in place while the body scrolls. Takes the props of `TkTabs`.
 * Never put a dialog's tabs inside its scrolling body or into the header's actions.
 */
export function TkModalTabs(props: TkTabsProps) {
  return (
    <div className="tk-v1-modal-tabs">
      <TkTabs {...props} />
    </div>
  );
}

/**
 * The steps of a dialog with several stages (README 6.25): a band of its own between
 * `TkModalHeader` and `TkModalBody`, with the same inset as `TkModalTabs`, so the sequence stays in
 * place while the body scrolls. Takes the props of `TkSteps`.
 */
export function TkModalSteps({
  "data-tutorial-id": tutorialId,
  ...props
}: TkStepsProps & { "data-tutorial-id"?: string }) {
  return (
    <div className="tk-v1-modal-steps" data-tutorial-id={tutorialId}>
      <TkSteps {...props} />
    </div>
  );
}

export interface TkModalPanesProps {
  /** The context column: who or what the record is. Scrolls on its own. */
  aside: ReactNode;
  /** Accessible name of the context column (it is an `<aside>`). */
  asideLabel: string;
  /** A `TkTabs` for the context column, fixed above its scroll region. */
  asideTabs?: ReactNode;
  /** A `TkTabs` for the work column, fixed above its scroll region. */
  tabs?: ReactNode;
  /** The work column. Scrolls on its own. */
  children: ReactNode;
  /**
   * Width of the context column: `xs` 248px (a wizard's step rail), `sm` 320px, `md` 400px
   * (default).
   */
  asideWidth?: "xs" | "sm" | "md";
  /**
   * Keeps the dialog the same height whatever the pane shows (default false: the dialog is as tall
   * as its content, up to the viewport). For a wizard, where the dialog must not grow and shrink
   * from step to step: it takes the viewport height less the backdrop's margin, up to 920px, and
   * each pane scrolls inside it.
   */
  fillHeight?: boolean;
  /**
   * Whether the context column is shown (default true). When false it is `hidden` and unreachable
   * and the work column takes the full width. The page keeps its own toggle button in the
   * dialog's header; this part does not draw one.
   */
  asideOpen?: boolean;
  /**
   * Reaches the work column's scroll region, for a page that must move it (a conversation that
   * opens at its newest message).
   */
  scrollRef?: Ref<HTMLDivElement>;
}

/**
 * A record detail with a context column beside a work column (README 6.28), each scrolling on its
 * own. Takes the place of `TkModalBody` in a dialog composed from parts. Each pane may carry a tab
 * band above its scroll region. Below 960px the panes stack (the context column first) and
 * scroll together as one region; the dialog's header and footer stay in place.
 */
export function TkModalPanes({
  aside,
  asideLabel,
  asideTabs,
  tabs,
  children,
  asideWidth = "md",
  fillHeight = false,
  asideOpen = true,
  scrollRef,
}: TkModalPanesProps) {
  return (
    <div
      className={cx("tk-v1-modal-panes", `tk-v1-modal-panes-${asideWidth}`)}
      data-aside={asideOpen ? "open" : "closed"}
      data-fill-height={fillHeight ? "" : undefined}
    >
      <aside
        className="tk-v1-modal-pane tk-v1-modal-pane-aside"
        aria-label={asideLabel}
        hidden={!asideOpen}
      >
        {asideTabs ? <div className="tk-v1-modal-tabs">{asideTabs}</div> : null}
        <div className="tk-v1-modal-pane-scroll">{aside}</div>
      </aside>
      <div className="tk-v1-modal-pane tk-v1-modal-pane-work">
        {tabs ? <div className="tk-v1-modal-tabs">{tabs}</div> : null}
        <div ref={scrollRef} className="tk-v1-modal-pane-scroll">
          {children}
        </div>
      </div>
    </div>
  );
}

export interface TkModalBodyProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Make this body the dialog's one vertical scroll region (README 6.8): the header and footer
   * stay in place and the inset stays inside the scroll box, so the scrollbar meets the edge.
   */
  scroll?: boolean;
  /** `subtle` puts the body on the quiet page colour, for a dialog whose content is a set of cards. */
  tone?: "subtle";
}

/**
 * The content region of a dialog composed from parts (`TkModal padding="none"`): it owns the body
 * inset, the way `TkPanelBody` does inside `TkPanel padding="none"`. Between `TkModalHeader` and
 * `TkModalFooter`.
 */
export function TkModalBody({
  scroll = false,
  tone,
  className,
  children,
  ...props
}: TkModalBodyProps) {
  return (
    <div
      className={cx(
        "tk-v1-modal-body",
        scroll && "tk-v1-modal-body-scroll",
        tone && `tk-v1-modal-body-${tone}`,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface TkModalFooterProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Closes without acting. Rendered before the primary action. */
  cancel?: ReactNode;
  /** The one primary action, at the trailing edge. */
  primary?: ReactNode;
  /** Further actions, before cancel (a secondary "Save draft"). */
  actions?: ReactNode;
  /** Content at the leading edge: a note on what the action does, or a destructive action set apart. */
  start?: ReactNode;
}

/**
 * The action row of a dialog composed from parts (README 6.19, form dialog): the actions at the
 * trailing edge, cancel before the one primary action. It owns its inset like `TkModalHeader`, so
 * pair it with `TkModal padding="none"`. The order is fixed by the slots, not by the caller.
 */
export function TkModalFooter({
  cancel,
  primary,
  actions,
  start,
  className,
  ...props
}: TkModalFooterProps) {
  return (
    <footer className={cx("tk-v1-modal-footer", className)} {...props}>
      {start ? <div className="tk-v1-modal-footer-start">{start}</div> : null}
      <div className="tk-v1-modal-footer-actions">
        {actions}
        {cancel}
        {primary}
      </div>
    </footer>
  );
}

export interface TkConfirmDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: "danger" | "primary";
}

export function TkConfirmDialog({
  isOpen,
  onConfirm,
  onCancel,
  title,
  message,
  confirmLabel = "OK",
  cancelLabel = "Cancel",
  confirmVariant = "danger",
}: TkConfirmDialogProps) {
  return (
    <TkModal isOpen={isOpen} onClose={onCancel} title={title} size="sm">
      <p className="tk-v1-confirm-message">{message}</p>
      <div className="tk-v1-modal-actions">
        <TkButton variant="secondary" onClick={onCancel}>
          {cancelLabel}
        </TkButton>
        <TkButton variant={confirmVariant} onClick={onConfirm}>
          {confirmLabel}
        </TkButton>
      </div>
    </TkModal>
  );
}
