import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type FormHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { CircleAlert, CircleCheck, Inbox, Info, TriangleAlert, X } from "lucide-react";
import * as m from "motion/react-m";
import { Select, type SelectOption } from "../inputs/Select.js";
import { mergeTooltipAnchor, useTitleAsTooltip, useTkTooltip } from "./HoverTip.js";
import { FieldSupport, describedBy, fieldSupportIds } from "./FieldSupport.js";
import { tkPageEnterClass } from "./Entry.js";
import { TK_SPRING_LIVELY } from "./motion.js";
import { TkNumberTicker } from "./MotionPrimitives.js";
import { TkInfoTip } from "./Overlays.js";
import { TkProgress, type TkProgressTone } from "./Progress.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkPageFrameProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  layout?: "document" | "workspace";
}

export const TkPageFrame = forwardRef<HTMLDivElement, TkPageFrameProps>(function TkPageFrame(
  { children, className, layout = "document", ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx(
        tkPageEnterClass,
        "tk-v1-page",
        layout === "workspace" && "tk-v1-page-workspace",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});

export interface TkPageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  copyClassName?: string;
  actionsClassName?: string;
  actionsProps?: HTMLAttributes<HTMLDivElement> & { "data-tutorial-id"?: string };
  eyebrowClassName?: string;
  descriptionClassName?: string;
}

export function TkPageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
  copyClassName,
  actionsClassName,
  actionsProps,
  eyebrowClassName,
  descriptionClassName,
  ...props
}: TkPageHeaderProps) {
  const { className: actionsPropsClassName, ...restActionsProps } = actionsProps ?? {};

  return (
    <header className={cx("tk-v1-page-header", className)} {...props}>
      <div className={cx("tk-v1-page-header-copy", copyClassName)}>
        {eyebrow ? (
          <span className={cx("tk-v1-page-eyebrow", eyebrowClassName)}>{eyebrow}</span>
        ) : null}
        <h1>{title}</h1>
        {description ? (
          <p className={cx("tk-v1-page-description", descriptionClassName)}>{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div
          className={cx("tk-v1-page-actions", actionsClassName, actionsPropsClassName)}
          {...restActionsProps}
        >
          {actions}
        </div>
      ) : null}
    </header>
  );
}

export type TkPanelVariant = "open" | "subtle" | "framed" | "raised";
export type TkPanelPadding = "none" | "sm" | "md" | "lg";

export interface TkPanelProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "article" | "aside";
  variant?: TkPanelVariant;
  padding?: TkPanelPadding;
  clip?: boolean;
  /**
   * A tint that says what the panel is about: `accent` a suggestion or a change the seller is about
   * to make, `warning` a flag that needs a look. Only on the `subtle` and `framed` variants.
   */
  tone?: "accent" | "warning";
  innerRef?: Ref<HTMLElement>;
}

export function TkPanel({
  as: Element = "div",
  variant = "framed",
  padding = "md",
  clip = false,
  tone,
  innerRef,
  className,
  children,
  ...props
}: TkPanelProps) {
  return (
    <Element
      ref={innerRef as never}
      className={cx(
        "tk-v1-panel",
        `tk-v1-panel-${variant}`,
        `tk-v1-panel-padding-${padding}`,
        clip && "tk-v1-panel-clip",
        tone && `tk-v1-panel-tone-${tone}`,
        className,
      )}
      {...props}
    >
      {children}
    </Element>
  );
}

export interface TkPanelHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  /** `compact` trims the band's top and bottom inset to 8px, for a short group title among several. */
  density?: "default" | "compact";
}

export function TkPanelHeader({
  title,
  description,
  eyebrow,
  actions,
  headingLevel = 3,
  density = "default",
  className,
  ...props
}: TkPanelHeaderProps) {
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";

  return (
    <header
      className={cx("tk-v1-panel-header", className)}
      data-density={density === "compact" ? "compact" : undefined}
      {...props}
    >
      <div className="tk-v1-panel-header-copy">
        {eyebrow ? <span className="tk-v1-panel-eyebrow">{eyebrow}</span> : null}
        <Heading>{title}</Heading>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="tk-v1-panel-actions">{actions}</div> : null}
    </header>
  );
}

export interface TkPanelBodyProps extends HTMLAttributes<HTMLDivElement> {
  padding?: Exclude<TkPanelPadding, "none">;
  /**
   * Make this body the panel's single vertical scroll region. The inset stays
   * inside the scroll box so the scrollbar meets the panel edge; the panel turns
   * into a column and this body takes the remaining height. Use it inside
   * `TkPanel padding="none"` — never wrap scrolling content in a padded panel.
   */
  scroll?: boolean;
  /**
   * A rule above the body, for the second and later bodies of one `TkPanel padding="none"` that
   * hold separate kinds of content (an account row, its access scope, its danger zone).
   */
  divided?: boolean;
  /** `danger` tints the body for the destructive zone that closes a card ("Remove this login"). */
  tone?: "danger";
}

export function TkPanelBody({
  padding = "md",
  scroll = false,
  divided = false,
  tone,
  className,
  children,
  ...props
}: TkPanelBodyProps) {
  return (
    <div
      className={cx(
        "tk-v1-panel-body",
        `tk-v1-panel-body-${padding}`,
        scroll && "tk-v1-panel-body-scroll",
        (divided || tone) && "tk-v1-panel-body-divided",
        tone && `tk-v1-panel-body-${tone}`,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface TkPanelFooterProps extends HTMLAttributes<HTMLElement> {
  align?: "between" | "end" | "center";
}

export function TkPanelFooter({
  align = "between",
  className,
  children,
  ...props
}: TkPanelFooterProps) {
  return (
    <footer
      className={cx("tk-v1-panel-footer", `tk-v1-panel-footer-${align}`, className)}
      {...props}
    >
      {children}
    </footer>
  );
}

export interface TkStackProps extends HTMLAttributes<HTMLDivElement> {
  /** `md` (default) is the page's own gap between sections; `sm` and `lg` are for tighter or looser groups. */
  gap?: "sm" | "md" | "lg";
  /** A hairline and the same gap above every item after the first (a few accounts in one table cell). */
  divided?: boolean;
}

/**
 * A column of page sections that share one wrapper (a tab panel's content): they keep the gap the
 * page gives its own sections. For fields in a form use `TkFormStack`.
 */
export function TkStack({ gap = "md", divided = false, className, children, ...props }: TkStackProps) {
  return (
    <div
      className={cx(
        "tk-v1-stack",
        gap !== "md" && `tk-v1-stack-${gap}`,
        divided && "tk-v1-stack-divided",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface TkFormStackProps extends HTMLAttributes<HTMLDivElement> {
  gap?: "sm" | "md" | "lg";
}

/** Shared vertical rhythm for fields, switches, and nested form groups. */
export function TkFormStack({ gap = "md", className, children, ...props }: TkFormStackProps) {
  return (
    <div className={cx("tk-v1-form-stack", `tk-v1-form-stack-${gap}`, className)} {...props}>
      {children}
    </div>
  );
}

export interface TkFormRowProps extends HTMLAttributes<HTMLDivElement> {
  /** How many fields share the line; default 2. */
  columns?: 2 | 3;
}

/**
 * Fields that belong on one line (README 6.27): a minimum and a maximum, a start and an end, a pair
 * of selects. The columns are equal and use the form stack's gap; labels share one line and
 * controls share one line, so a hint or an error under one field never pushes its neighbour's
 * control down. One column below 640px. A child's own `width` step still applies inside its column.
 */
export function TkFormRow({ columns = 2, className, children, ...props }: TkFormRowProps) {
  return (
    <div className={cx("tk-v1-form-row", `tk-v1-form-row-${columns}`, className)} {...props}>
      {children}
    </div>
  );
}

export interface TkFormGroupProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  headingLevel?: 3 | 4;
  /**
   * Actions for the whole group, at the trailing end of the title row ("Refresh", "Open the
   * knowledge base"): `TkButton size="sm"` or a link-like button. One or two, not a toolbar.
   */
  actions?: ReactNode;
  /**
   * Whether the group is set off from what is above it by a line (default true). Pass `false` for
   * the first group of a column or a step, which has nothing above it to be divided from; a group
   * right after a `TkStepIntro` drops its line without it.
   */
  divider?: boolean;
}

/**
 * A titled subgroup inside a form or a wizard step (README 6.2, 6.19); owns its heading,
 * description, optional trailing actions and internal spacing. Stacked in a `TkFormStack`, groups
 * keep the stack's gap on both sides of their divider.
 */
export function TkFormGroup({
  title,
  description,
  headingLevel = 4,
  actions,
  divider = true,
  className,
  children,
  ...props
}: TkFormGroupProps) {
  const Heading = headingLevel === 3 ? "h3" : "h4";
  const heading = (
    <>
      <Heading>{title}</Heading>
      {description ? <p>{description}</p> : null}
    </>
  );

  return (
    <section
      className={cx("tk-v1-form-group", className)}
      data-divider={divider ? undefined : "false"}
      {...props}
    >
      {actions ? (
        <header className="tk-v1-form-group-header" data-has-actions="">
          <div className="tk-v1-form-group-heading">{heading}</div>
          <div className="tk-v1-form-group-actions">{actions}</div>
        </header>
      ) : (
        <header className="tk-v1-form-group-header">{heading}</header>
      )}
      <div className="tk-v1-form-group-body">{children}</div>
    </section>
  );
}

export interface TkToolbarProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "open" | "framed";
}

export const TkToolbar = forwardRef<HTMLDivElement, TkToolbarProps>(function TkToolbar(
  { variant = "framed", className, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("tk-v1-toolbar", `tk-v1-toolbar-${variant}`, className)}
      {...props}
    >
      {children}
    </div>
  );
});

export interface TkTableFrameProps extends HTMLAttributes<HTMLDivElement> {
  compact?: boolean;
  /**
   * With `compact`: also trims the inline padding of every cell from 12px to 8px and sets the header
   * labels at the 12px micro size, for a wide list a seller scans across (the samples queue), so more
   * columns fit before the frame scrolls sideways.
   */
  dense?: boolean;
  /** Keep every cell on one line; the frame scrolls sideways instead (a spreadsheet preview). */
  nowrap?: boolean;
  /**
   * The header row stays at the top while the rows scroll. Give the frame a height cap (`max-height`
   * from the page's own layout class) for it to have something to scroll.
   */
  stickyHeader?: boolean;
  /**
   * The table's last column stays at the frame's right edge while the other columns scroll sideways
   * (README 6.6): header cell and body cells of that column, with an opaque ground and a hairline on
   * their left edge. For a wide table whose one trailing column (a deadline, a status, the row
   * actions) must never be scrolled out of sight. Do not use it on a table that fits its frame, or
   * on one with spanning rows.
   */
  stickyEnd?: boolean;
  variant?: "standalone" | "embedded";
  /**
   * The table is refreshing and its rows are about to change (README 6.6): the body rows dim, a thin
   * bar moves along the frame's top edge and `aria-busy` is set. The rows stay in place, readable
   * and clickable. Not for the first load, which is `TkLoadingState`.
   */
  busy?: boolean;
}

export const TkTableFrame = forwardRef<HTMLDivElement, TkTableFrameProps>(function TkTableFrame(
  {
    compact = false,
    dense = false,
    nowrap = false,
    stickyHeader = false,
    stickyEnd = false,
    variant = "standalone",
    busy = false,
    className,
    children,
    ...props
  },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx(
        "tk-v1-table-frame",
        `tk-v1-table-frame-${variant}`,
        compact && "tk-v1-table-compact",
        dense && "tk-v1-table-dense",
        nowrap && "tk-v1-table-nowrap",
        stickyHeader && "tk-v1-table-sticky-header",
        stickyEnd && "tk-v1-table-sticky-end",
        busy && "tk-v1-table-frame-busy",
        className,
      )}
      aria-busy={busy || undefined}
      {...props}
    >
      {children}
    </div>
  );
});

/**
 * Elements that swallow a row click instead of activating the row.
 *
 * Matched with `closest()`, so an entry only helps when it is the clicked
 * element or one of its ancestors. A control whose visible surface is a
 * *sibling* of its real input - the switch primitives paint a `<span>` track
 * next to a visually hidden `<input>` - is never matched by the element names
 * alone, so those primitives tag their own root with
 * `data-tk-row-action-exempt`. Any future control shaped that way must do the
 * same; adding the element name here would not reach it.
 */
const TABLE_ROW_INTERACTIVE_DESCENDANT =
  "a, button, input, select, textarea, [role='button'], [role='link'], [role='checkbox'], [role='switch'], [role='combobox'], [contenteditable='true'], [data-tk-row-action-exempt]";

function isInteractiveTableRowDescendant(
  target: EventTarget | null,
  row: HTMLTableRowElement,
): boolean {
  if (!(target instanceof Element) || target === row) return false;
  return Boolean(target.closest(TABLE_ROW_INTERACTIVE_DESCENDANT));
}

export interface TkInteractiveTableRowProps extends Omit<
  HTMLAttributes<HTMLTableRowElement>,
  "onClick" | "onKeyDown"
> {
  onActivate: () => void;
  disabled?: boolean;
  /** Tint the row (a record the seller just created) until the page stops asking for it. */
  highlighted?: boolean;
  /** The row belongs to a group row above it (a shop under its collection): a guide line leads to it (README 6.73). */
  child?: boolean;
}

/** Clickable record row that preserves native table semantics and ignores nested controls. */
export const TkInteractiveTableRow = forwardRef<HTMLTableRowElement, TkInteractiveTableRowProps>(
  function TkInteractiveTableRow(
    { onActivate, disabled = false, highlighted = false, child = false, className, ...props },
    ref,
  ) {
    return (
      <tr
        {...props}
        ref={ref}
        tabIndex={disabled ? undefined : 0}
        aria-disabled={disabled || undefined}
        data-highlighted={highlighted ? "true" : undefined}
        className={cx(!disabled && "tk-v1-table-row-action", child && "tk-v1-table-child-row", className)}
        onClick={(event) => {
          if (
            disabled ||
            event.defaultPrevented ||
            isInteractiveTableRowDescendant(event.target, event.currentTarget)
          ) {
            return;
          }
          onActivate();
        }}
        onKeyDown={(event) => {
          if (disabled || event.defaultPrevented || event.target !== event.currentTarget) return;
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          onActivate();
        }}
      />
    );
  },
);

/** Laid over a loading button's content, which stays in place (faded) so the width holds. */
function ButtonSpinner() {
  return (
    <span className="tk-v1-button-spinner" aria-hidden="true">
      <span className="tk-v1-spinner" />
    </span>
  );
}

export type TkButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "link";
export type TkButtonSize = "sm" | "md" | "lg";

interface TkButtonOwnProps {
  /**
   * `link` is a text button with an underline for a low-key action inside a sentence or a header
   * ("skip for now", "edit"): no border, background or fixed height, and `size="md"` takes the
   * surrounding text size (README 6.1).
   */
  variant?: TkButtonVariant;
  size?: TkButtonSize;
  leadingIcon?: ReactNode;
  /**
   * A pill that floats over the content on a shadow, for the one action that follows the reader
   * ("Back to top"). Place it with `position: fixed` from the page; the look is the part's.
   */
  floating?: boolean;
  /**
   * Small `TkBadge` counts after the label, inside the one button ("View the list ✓12 ✕2"): one
   * click target and one `aria-expanded`, not a button with a row of badges beside it. They are
   * decoration for the eye (`aria-hidden`), so the label or the button's `title` must say what
   * they count.
   */
  badges?: ReactNode;
}

export interface TkButtonProps extends TkButtonOwnProps, ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  href?: undefined;
}

/**
 * The `href` form: an `<a>` with the button look, for going to another address. Opening a new tab
 * (`target="_blank"`) always adds `rel="noopener noreferrer"`. A disabled link drops its `href`.
 * There is no `loading` state: a link navigates, it does not wait.
 */
export interface TkButtonAnchorProps
  extends TkButtonOwnProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "type"> {
  href: string;
  disabled?: boolean;
}

function mergeRel(rel: string | undefined) {
  return Array.from(new Set([...(rel?.split(/\s+/) ?? []), "noopener", "noreferrer"]))
    .filter(Boolean)
    .join(" ");
}

function buttonClasses(
  variant: TkButtonVariant,
  size: TkButtonSize,
  className?: string,
  floating?: boolean,
) {
  return cx(
    "tk-v1-button",
    `tk-v1-button-${variant}`,
    `tk-v1-button-${size}`,
    floating && "tk-v1-button-floating",
    className,
  );
}

const TkButtonControl = forwardRef<HTMLButtonElement, TkButtonProps>(function TkButtonControl(
  {
    variant = "secondary",
    size = "md",
    loading = false,
    leadingIcon,
    floating,
    badges,
    className,
    children,
    disabled,
    type = "button",
    ...rest
  },
  ref,
) {
  const { props, tooltip } = useTitleAsTooltip(rest, ref);
  return (
    <>
      <button
        className={buttonClasses(variant, size, className, floating)}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        type={type}
        {...props}
      >
        {leadingIcon}
        <span>{children}</span>
        {badges ? (
          <span className="tk-v1-button-badges" aria-hidden="true">
            {badges}
          </span>
        ) : null}
        {loading ? <ButtonSpinner /> : null}
      </button>
      {tooltip}
    </>
  );
});

const TkButtonAnchor = forwardRef<HTMLAnchorElement, TkButtonAnchorProps>(function TkButtonAnchor(
  {
    variant = "secondary",
    size = "md",
    leadingIcon,
    floating,
    badges,
    className,
    children,
    disabled,
    href,
    target,
    rel,
    onClick,
    ...rest
  },
  ref,
) {
  const { props, tooltip } = useTitleAsTooltip(rest, ref);
  return (
    <>
      <a
        className={buttonClasses(variant, size, className, floating)}
        href={disabled ? undefined : href}
        role={disabled ? "link" : undefined}
        aria-disabled={disabled || undefined}
        target={target}
        rel={target === "_blank" ? mergeRel(rel) : rel}
        onClick={disabled ? (event) => event.preventDefault() : onClick}
        {...props}
      >
        {leadingIcon}
        <span>{children}</span>
        {badges ? (
          <span className="tk-v1-button-badges" aria-hidden="true">
            {badges}
          </span>
        ) : null}
      </a>
      {tooltip}
    </>
  );
});

type TkButtonComponent = {
  (props: TkButtonProps & RefAttributes<HTMLButtonElement>): ReactElement | null;
  (props: TkButtonAnchorProps & RefAttributes<HTMLAnchorElement>): ReactElement | null;
  displayName?: string;
};

/** A button; with `href` it renders an anchor with the same look. */
export const TkButton = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  TkButtonProps | TkButtonAnchorProps
>(function TkButton(props, ref) {
  return props.href === undefined ? (
    <TkButtonControl {...props} ref={ref as Ref<HTMLButtonElement>} />
  ) : (
    <TkButtonAnchor {...props} ref={ref as Ref<HTMLAnchorElement>} />
  );
}) as TkButtonComponent;

export interface TkIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: Exclude<TkButtonVariant, "link">;
  size?: TkButtonSize;
  loading?: boolean;
}

export const TkIconButton = forwardRef<HTMLButtonElement, TkIconButtonProps>(function TkIconButton(
  {
    label,
    variant = "secondary",
    size = "md",
    loading = false,
    className,
    children,
    disabled,
    title,
    type = "button",
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  // The icon's name shows in the shared tooltip, never the browser's `title` bubble (README 6.8).
  const { anchorProps, tooltip } = useTkTooltip({ label: title ?? label });
  return (
    <>
      <button
        className={cx(
          "tk-v1-button",
          `tk-v1-button-${variant}`,
          `tk-v1-button-${size}`,
          "tk-v1-icon-button",
          className,
        )}
        aria-label={label}
        aria-busy={loading || undefined}
        disabled={disabled || loading}
        type={type}
        {...props}
        {...mergeTooltipAnchor(
          anchorProps,
          {
            "aria-describedby": props["aria-describedby"],
            onPointerEnter,
            onPointerLeave,
            onFocus,
            onBlur,
          },
          ref,
        )}
      >
        {children}
        {loading ? <ButtonSpinner /> : null}
      </button>
      {tooltip}
    </>
  );
});

export interface TkIconLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> {
  label: string;
  href: string;
  variant?: Exclude<TkButtonVariant, "link">;
  size?: TkButtonSize;
  children: ReactNode;
}

/**
 * The icon-only action that goes to another address (README 6.1): an `<a>` with the `TkIconButton`
 * look, named by `label`. `target="_blank"` always gets `rel="noopener noreferrer"`.
 */
export const TkIconLink = forwardRef<HTMLAnchorElement, TkIconLinkProps>(function TkIconLink(
  {
    label,
    variant = "secondary",
    size = "md",
    className,
    children,
    title,
    target,
    rel,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const { anchorProps, tooltip } = useTkTooltip({ label: title ?? label });
  return (
    <>
      <a
        className={cx(
          "tk-v1-button",
          `tk-v1-button-${variant}`,
          `tk-v1-button-${size}`,
          "tk-v1-icon-button",
          className,
        )}
        aria-label={label}
        target={target}
        rel={target === "_blank" ? mergeRel(rel) : rel}
        {...props}
        {...mergeTooltipAnchor(
          anchorProps,
          {
            "aria-describedby": props["aria-describedby"],
            onPointerEnter,
            onPointerLeave,
            onFocus,
            onBlur,
          },
          ref,
        )}
      >
        {children}
      </a>
      {tooltip}
    </>
  );
});

export interface TkComposerProps extends Omit<
  FormHTMLAttributes<HTMLFormElement>,
  "onChange" | "onSubmit"
> {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
  submitLabel: string;
  submittingLabel?: string;
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  submitDisabled?: boolean;
  submitting?: boolean;
  tools?: ReactNode;
  /** Secondary send actions, grouped with the primary Send at the footer's end. */
  secondaryActions?: ReactNode;
  textareaRef?: Ref<HTMLTextAreaElement>;
  textareaProps?: Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    "aria-label" | "disabled" | "onChange" | "placeholder" | "value"
  >;
}

export function TkComposer({
  value,
  onValueChange,
  onSubmit,
  submitLabel,
  submittingLabel,
  placeholder,
  ariaLabel,
  disabled = false,
  submitDisabled = false,
  submitting = false,
  tools,
  secondaryActions,
  textareaRef,
  textareaProps,
  className,
  ...props
}: TkComposerProps) {
  return (
    <form
      className={cx("tk-v1-composer", className)}
      onSubmit={(event) => {
        event.preventDefault();
        if (disabled || submitDisabled || submitting) return;
        onSubmit();
      }}
      {...props}
    >
      <textarea
        {...textareaProps}
        ref={textareaRef}
        className={cx("tk-v1-composer-input", textareaProps?.className)}
        aria-label={ariaLabel ?? placeholder}
        disabled={disabled || submitting}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={(event) => {
          textareaProps?.onKeyDown?.(event);
          if (event.defaultPrevented) return;
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            if (!disabled && !submitDisabled && !submitting) onSubmit();
          }
        }}
      />
      <div className="tk-v1-composer-footer">
        {tools ? <div className="tk-v1-composer-tools">{tools}</div> : null}
        <div className="tk-v1-composer-action">
          {secondaryActions}
          <TkButton
            variant="primary"
            size="sm"
            type="submit"
            disabled={disabled || submitDisabled}
            loading={submitting}
          >
            {submitting ? (submittingLabel ?? submitLabel) : submitLabel}
          </TkButton>
        </div>
      </div>
    </form>
  );
}

export type TkBadgeTone = "neutral" | "info" | "success" | "warning" | "danger" | "accent";

export interface TkBadgeProps extends Pick<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | "aria-controls"
  | "aria-expanded"
  | "aria-haspopup"
  | "aria-label"
  | "aria-pressed"
  | "disabled"
  | "title"
> {
  tone?: TkBadgeTone;
  dot?: boolean;
  /** `lg` is a taller badge for the head of a record, where it also carries `aside` and `count`. */
  size?: "md" | "lg";
  /** A second phrase after the label, set off by a rule ("Hand-off | View"): what pressing does. */
  aside?: ReactNode;
  /** A number in a small pill after the label ("2" reviews); give it only when it is more than one. */
  count?: number;
  /** A dashed outline: the badge stands for several that did not fit ("+3"). */
  dashed?: boolean;
  children: ReactNode;
  /**
   * Makes the badge a button that opens its details. The badge itself is the control, so pair it
   * with `aria-expanded` (or `aria-haspopup`) to say what it opens. Without it the badge is a
   * non-interactive `span`; the interactive props are ignored in that case, except `title`, which
   * the `span` carries so a badge can explain itself.
   */
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

export function TkBadge({
  tone = "neutral",
  dot = false,
  dashed = false,
  size = "md",
  aside,
  count,
  children,
  onClick,
  title,
  ...buttonProps
}: TkBadgeProps) {
  const className = cx(
    "tk-v1-badge",
    `tk-v1-badge-${tone}`,
    dashed && "tk-v1-badge-dashed",
    size === "lg" && "tk-v1-badge-lg",
    onClick && "tk-v1-badge-action",
  );
  // `title` shows in the shared tooltip, never the browser's bubble (README 6.8).
  const { anchorProps, tooltip } = useTkTooltip({ label: title });
  const content = (
    <>
      {dot && <span className="tk-v1-badge-dot" aria-hidden="true" />}
      {children}
      {aside ? <span className="tk-v1-badge-aside">{aside}</span> : null}
      {count !== undefined ? <span className="tk-v1-badge-count">{count}</span> : null}
    </>
  );
  if (onClick) {
    return (
      <>
        <button
          type="button"
          className={className}
          onClick={onClick}
          {...buttonProps}
          {...mergeTooltipAnchor(anchorProps, {})}
        >
          {content}
        </button>
        {tooltip}
      </>
    );
  }
  // The interactive props are ignored here, but a title still explains what the badge says.
  return (
    <>
      <span className={className} {...mergeTooltipAnchor(anchorProps, {})}>
        {content}
      </span>
      {tooltip}
    </>
  );
}

/**
 * How wide a control is (README 6.2): as wide as what it holds, never as wide as its card.
 * `xs` a count of a few digits, `sm` a number with a unit or a date, `md` a name or a choice,
 * `lg` a line of text such as a title or an address, `xl` a long single line such as a name
 * template, `full` the whole row (the default, for search bars and controls laid out by a grid).
 * The label and the support text keep the row's width.
 */
export type TkControlWidth = "xs" | "sm" | "md" | "lg" | "xl" | "full";

function controlWidthClass(width: TkControlWidth | undefined) {
  return width && width !== "full" ? `tk-v1-control-width-${width}` : undefined;
}

export interface TkFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "prefix" | "size"
> {
  label: string;
  /** Keep an accessible label without adding a second toolbar row. */
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  prefix?: ReactNode;
  /**
   * Content at the control's trailing edge, inside its border: a unit ("days") or a clear button.
   * The mirror of `prefix`; a button placed here is a `TkIconButton size="sm" variant="ghost"`.
   */
  suffix?: ReactNode;
  /** The control's width; see {@link TkControlWidth}. */
  width?: TkControlWidth;
  /** Reaches the input (React 19 passes `ref` as a prop); for callers that must read the caret. */
  ref?: Ref<HTMLInputElement>;
}

export function TkField({
  label,
  hideLabel,
  hint,
  error,
  prefix,
  suffix,
  width,
  className,
  id,
  ...props
}: TkFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const { errorId, hintId } = fieldSupportIds(inputId, error, hint);

  return (
    <div
      className={cx(
        "tk-v1-field",
        controlWidthClass(width),
        error && "tk-v1-field-error",
        className,
      )}
    >
      <label className={cx("tk-v1-label", hideLabel && "tk-v1-label-hidden")} htmlFor={inputId}>
        {label}
      </label>
      <div className="tk-v1-input-shell">
        {prefix && <span className="tk-v1-input-prefix">{prefix}</span>}
        <input
          id={inputId}
          className="tk-v1-input"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(errorId, hintId)}
          {...props}
        />
        {suffix && <span className="tk-v1-input-suffix">{suffix}</span>}
      </div>
      <FieldSupport error={error} hint={hint} errorId={errorId} hintId={hintId} />
    </div>
  );
}

export interface TkChoiceSelectProps {
  label: string;
  /** Keep the label as the accessible name without showing it, as `TkField` does. */
  hideLabel?: boolean;
  /**
   * A `TkInfoTip` beside the label: what the choices mean, for a filter whose options need
   * explaining. Line breaks in it are kept. Not shown while the label is hidden.
   */
  labelInfo?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  hint?: string;
  /** Shown first, in the danger tone; the hint stays under it. */
  error?: string;
  disabled?: boolean;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  /** The control's width; see {@link TkControlWidth}. */
  width?: TkControlWidth;
  /** A choice must be made before the form can be submitted; the label shows the required mark. */
  required?: boolean;
  className?: string;
}

export function TkChoiceSelect({
  label,
  hideLabel,
  labelInfo,
  value,
  onChange,
  options,
  hint,
  error,
  disabled,
  placeholder,
  searchable,
  searchPlaceholder,
  width,
  required,
  className,
}: TkChoiceSelectProps) {
  const generatedId = useId();
  const { errorId, hintId } = fieldSupportIds(generatedId, error, hint);

  return (
    <div
      className={cx(
        "tk-v1-field",
        controlWidthClass(width),
        error && "tk-v1-field-error",
        className,
      )}
      data-required={required ? "" : undefined}
    >
      {labelInfo && !hideLabel ? (
        <div className="tk-v1-label-info-row">
          <span className="tk-v1-label">{label}</span>
          <TkInfoTip label={labelInfo} />
        </div>
      ) : (
        <span className={cx("tk-v1-label", hideLabel && "tk-v1-label-hidden")}>{label}</span>
      )}
      <Select
        value={value}
        onChange={onChange}
        options={options}
        placeholder={placeholder}
        ariaLabel={label}
        ariaDescribedBy={describedBy(errorId, hintId)}
        disabled={disabled}
        searchable={searchable}
        searchPlaceholder={searchPlaceholder}
        className="tk-v1-choice-select-control"
      />
      <FieldSupport error={error} hint={hint} errorId={errorId} hintId={hintId} />
    </div>
  );
}

/** Tab counts read as plain integers, the same text as before they were animated. */
function formatTabCount(value: number): string {
  return String(Math.round(value));
}

export interface TkTabItem {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  count?: number;
  tone?: "default" | "success" | "warning";
  buttonProps?: Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "children" | "onClick" | "onKeyDown" | "role"
  > & { "data-tutorial-id"?: string };
}

export interface TkTabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: TkTabItem[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  variant?: "line" | "rail";
  scrollable?: boolean;
  descriptionLines?: 1 | 2 | 3;
  idPrefix?: string;
}

export function TkTabs({
  items,
  value,
  onChange,
  label,
  variant = "line",
  scrollable = false,
  descriptionLines = 1,
  idPrefix,
  className,
  ...props
}: TkTabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const indicatorGroupId = useId();

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + items.length) % items.length;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % items.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = items.length - 1;
    const next = items[nextIndex];
    onChange(next.id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div
      className={cx(
        "tk-v1-tabs",
        `tk-v1-tabs-${variant}`,
        scrollable && "tk-v1-tabs-scrollable",
        `tk-v1-tabs-description-lines-${descriptionLines}`,
        className,
      )}
      role="tablist"
      aria-label={label}
      {...props}
    >
      {items.map((item, index) => {
        const selected = item.id === value;
        return (
          <button
            {...item.buttonProps}
            key={item.id}
            type={item.buttonProps?.type ?? "button"}
            id={
              item.buttonProps?.id ??
              (idPrefix ? `${idPrefix}-${item.id.toLowerCase()}` : undefined)
            }
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            className={cx(
              "tk-v1-tab",
              selected && "tk-v1-tab-active",
              item.tone && item.tone !== "default" && `tk-v1-tab-${item.tone}`,
              item.buttonProps?.className,
            )}
            role="tab"
            aria-selected={selected}
            data-state={selected ? "active" : "inactive"}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {selected && variant === "rail" ? (
              <m.span
                className="tk-v1-tab-rail-indicator"
                layoutId={`tk-tab-rail-${indicatorGroupId}`}
                transition={TK_SPRING_LIVELY}
                aria-hidden="true"
              />
            ) : null}
            <span className="tk-v1-tab-content">
              {item.icon ? <span className="tk-v1-tab-icon">{item.icon}</span> : null}
              {item.description ? (
                <span className="tk-v1-tab-copy">
                  <strong>{item.label}</strong>
                  <small>{item.description}</small>
                </span>
              ) : (
                item.label
              )}
              {item.count !== undefined && (
                // A queue count rolls to its new value instead of jumping (README 6.36).
                <span className="tk-v1-tab-count">
                  <TkNumberTicker value={item.count} format={formatTabCount} />
                </span>
              )}
            </span>
            {selected && variant === "line" ? (
              <m.span
                className="tk-v1-tab-indicator"
                layoutId={`tk-tab-line-${indicatorGroupId}`}
                transition={TK_SPRING_LIVELY}
                aria-hidden="true"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export interface TkSegmentedItem {
  id: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface TkSegmentedProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: TkSegmentedItem[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  size?: "sm" | "md";
}

export function TkSegmented({
  items,
  value,
  onChange,
  label,
  size = "md",
  className,
  ...props
}: TkSegmentedProps) {
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const indicatorGroupId = useId();

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const enabledIndexes = items
      .map((item, itemIndex) => (item.disabled ? -1 : itemIndex))
      .filter((itemIndex) => itemIndex >= 0);
    if (!enabledIndexes.length) return;
    const currentEnabledIndex = Math.max(0, enabledIndexes.indexOf(index));
    let nextEnabledIndex = currentEnabledIndex;
    if (event.key === "ArrowLeft") {
      nextEnabledIndex = (currentEnabledIndex - 1 + enabledIndexes.length) % enabledIndexes.length;
    }
    if (event.key === "ArrowRight") {
      nextEnabledIndex = (currentEnabledIndex + 1) % enabledIndexes.length;
    }
    if (event.key === "Home") nextEnabledIndex = 0;
    if (event.key === "End") nextEnabledIndex = enabledIndexes.length - 1;
    const nextIndex = enabledIndexes[nextEnabledIndex];
    const nextItem = items[nextIndex];
    onChange(nextItem.id);
    itemRefs.current[nextIndex]?.focus();
  }

  return (
    <div
      className={cx("tk-v1-segmented", `tk-v1-segmented-${size}`, className)}
      role="radiogroup"
      aria-label={label}
      {...props}
    >
      {items.map((item, index) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            data-state={selected ? "checked" : "unchecked"}
            className={cx("tk-v1-segmented-item", selected && "tk-v1-segmented-item-active")}
            disabled={item.disabled}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {selected ? (
              <m.span
                className="tk-v1-segmented-indicator"
                layoutId={`tk-seg-${indicatorGroupId}`}
                transition={TK_SPRING_LIVELY}
                aria-hidden="true"
              />
            ) : null}
            <span className="tk-v1-segmented-content">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export type TkSectionVariant = "open" | "framed" | "raised";

export interface TkSectionProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: string;
  description?: string;
  action?: ReactNode;
  variant?: TkSectionVariant;
  headingLevel?: 2 | 3;
  children: ReactNode;
}

export function TkSection({
  title,
  description,
  action,
  variant = "open",
  headingLevel = 3,
  children,
  className,
  ...props
}: TkSectionProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <section className={cx("tk-v1-section", `tk-v1-section-${variant}`, className)} {...props}>
      <header className="tk-v1-section-header">
        <div>
          <Heading>{title}</Heading>
          {description && <p>{description}</p>}
        </div>
        {action && <div className="tk-v1-section-action">{action}</div>}
      </header>
      <div className="tk-v1-section-body">{children}</div>
    </section>
  );
}

/**
 * True while a switch shows "on" because the person turned it on - not because it rendered on. The
 * track then plays its one-time signal ring (README 5.7); a switch that loads checked stays still.
 */
function useSwitchedOnSignal(checked: boolean): boolean {
  const [armed, setArmed] = useState(!checked);
  useEffect(() => {
    if (!checked) setArmed(true);
  }, [checked]);
  return checked && armed;
}

export function TkSwitch({
  label,
  description,
  status,
  checked,
  onChange,
  disabled = false,
  className,
}: {
  label: string;
  description?: string;
  /** A badge after the label that says the switch is not doing its work (a `TkBadge`). */
  status?: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}) {
  const state = checked ? "checked" : "unchecked";
  const disabledAttr = disabled ? "" : undefined;
  const signal = useSwitchedOnSignal(checked);

  return (
    <label
      className={cx("tk-v1-switch-row", disabled && "is-disabled", className)}
      data-state={state}
      data-disabled={disabledAttr}
      data-tk-row-action-exempt
    >
      <span>
        <span className="tk-v1-switch-label">
          {label}
          {status ? <span className="tk-v1-switch-status">{status}</span> : null}
        </span>
        {description && <span className="tk-v1-switch-description">{description}</span>}
      </span>
      <input
        className="tk-v1-switch-input"
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
      />
      <span
        className="tk-v1-switch-track"
        data-state={state}
        data-disabled={disabledAttr}
        data-signal={signal ? "" : undefined}
        aria-hidden="true"
      >
        <span className="tk-v1-switch-thumb" data-state={state} data-disabled={disabledAttr} />
      </span>
    </label>
  );
}

export interface TkSwitchControlProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "checked" | "onChange"
> {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Compact switch for tables and composite cards that already render their own visible label. */
export function TkSwitchControl({
  label,
  checked,
  onChange,
  disabled = false,
  className,
  ...props
}: TkSwitchControlProps) {
  const state = checked ? "checked" : "unchecked";
  const disabledAttr = disabled ? "" : undefined;
  const signal = useSwitchedOnSignal(checked);

  return (
    <label
      className={cx("tk-v1-switch-control", disabled && "is-disabled", className)}
      data-state={state}
      data-disabled={disabledAttr}
      data-tk-row-action-exempt
    >
      <input
        {...props}
        className="tk-v1-switch-input"
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
        aria-label={label}
      />
      <span
        className="tk-v1-switch-track"
        data-state={state}
        data-disabled={disabledAttr}
        data-signal={signal ? "" : undefined}
        aria-hidden="true"
      >
        <span className="tk-v1-switch-thumb" data-state={state} data-disabled={disabledAttr} />
      </span>
    </label>
  );
}

export function TkStatus({
  tone = "neutral",
  live = false,
  label,
  detail,
}: {
  tone?: TkBadgeTone;
  live?: boolean;
  label: string;
  detail?: string;
}) {
  return (
    <div className={cx("tk-v1-status", `tk-v1-status-${tone}`, live && "tk-v1-status-live")}>
      <span className="tk-v1-status-signal" aria-hidden="true" />
      <span className="tk-v1-status-copy">
        <strong>{label}</strong>
        {detail && <span>{detail}</span>}
      </span>
    </div>
  );
}

const ALERT_TONE_ICON = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
} as const;

/** `onDismiss` adds a close button; it needs the label a screen reader says, worded by the caller. */
type TkAlertDismiss =
  | { onDismiss?: undefined; dismissLabel?: undefined }
  | { onDismiss: () => void; dismissLabel: string };

export type TkAlertProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  tone?: "info" | "success" | "warning" | "danger";
  title?: ReactNode;
  /** A small badge before the title ("Step 2 of 4", "Important"): a `TkBadge`. */
  badge?: ReactNode;
  /** Trailing controls (README 6.9): usually one small primary button. A dismiss button sits after them. */
  actions?: ReactNode;
} & TkAlertDismiss;

export function TkAlert({
  tone = "info",
  title,
  badge,
  children,
  actions,
  onDismiss,
  dismissLabel,
  className,
  ...props
}: TkAlertProps) {
  const AlertIcon = ALERT_TONE_ICON[tone];

  return (
    <div
      className={cx("tk-v1-alert", `tk-v1-alert-${tone}`, className)}
      role={tone === "danger" ? "alert" : "status"}
      {...props}
    >
      <span className="tk-v1-alert-signal" aria-hidden="true">
        <AlertIcon size={16} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="tk-v1-alert-copy">
        {badge ? (
          <span className="tk-v1-alert-heading">
            {badge}
            {title ? <strong>{title}</strong> : null}
          </span>
        ) : title ? (
          <strong>{title}</strong>
        ) : null}
        {children ? <div>{children}</div> : null}
      </div>
      {actions || onDismiss ? (
        <div className="tk-v1-alert-actions">
          {actions}
          {onDismiss ? (
            <TkIconButton label={dismissLabel} variant="ghost" size="sm" onClick={onDismiss}>
              <X size={16} aria-hidden="true" />
            </TkIconButton>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export type TkMetricDeltaTone = "success" | "warning" | "danger" | "neutral";

export function TkMetric({
  label,
  labelInfo,
  value,
  valueTone,
  highlight = false,
  tone,
  size = "md",
  delta,
  deltaTone = "success",
  progress,
  note,
  notes,
}: {
  label: string;
  /** What the number counts, in one sentence: a `TkInfoTip` after the label (README 6.23). */
  labelInfo?: string;
  /** The figure: usually text, or a `TkNumberTicker` when the number updates live. */
  value: ReactNode;
  /** `success` colours the figure for a favourable result ("90% likely to beat the baseline"). */
  valueTone?: "success";
  /** Marks the one card of a row the verdict rests on: an accent border and tint. */
  highlight?: boolean;
  /** `danger` tints the card and the figure red: the count of what went wrong. */
  tone?: "danger";
  /** `sm` sets the number in supporting-size semibold, for a row of facts inside a list row. */
  size?: "md" | "sm";
  /** A change ("+12% vs last week"); in the success tone unless `deltaTone` says otherwise. */
  delta?: string;
  /** The tone of `delta`: `success` (default) a favourable change, `warning` or `danger` an unfavourable one, `neutral` a change that is neither. */
  deltaTone?: TkMetricDeltaTone;
  /** A bar under the number: how far the number is toward a limit. `label` names the bar. */
  progress?: { value: number; max?: number; tone?: TkProgressTone; label: string };
  /** A quiet line under the number: what it covers, or when it was counted. */
  note?: string;
  /** Several quiet lines under the number, one line each; with or instead of `note`. */
  notes?: readonly string[];
}) {
  return (
    <div
      className={cx(
        "tk-v1-metric",
        highlight && "tk-v1-metric-highlight",
        tone && `tk-v1-metric-${tone}`,
        size === "sm" && "tk-v1-metric-sm",
      )}
    >
      {labelInfo ? (
        <span className="tk-v1-metric-label">
          {label}
          <TkInfoTip label={labelInfo} />
        </span>
      ) : (
        <span>{label}</span>
      )}
      <strong className={valueTone && `tk-v1-metric-value-${valueTone}`}>{value}</strong>
      {delta && <small className={`tk-v1-metric-delta-${deltaTone}`}>{delta}</small>}
      {progress && (
        <div className="tk-v1-metric-progress">
          <TkProgress
            label={progress.label}
            hideLabel
            value={progress.value}
            max={progress.max}
            tone={progress.tone}
            size="sm"
          />
        </div>
      )}
      {note && <p className="tk-v1-metric-note">{note}</p>}
      {notes && notes.length > 0 ? (
        <p className="tk-v1-metric-note">
          {notes.map((line) => (
            <span key={line} className="tk-v1-metric-note-line">
              {line}
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}

export function TkEmptyState({
  eyebrow,
  title,
  description,
  icon,
  action,
  headingLevel = 2,
  size = "default",
  busy = false,
  className,
}: {
  eyebrow?: string;
  /** Usually text; a node when the title is a masked name (`TkPrivate`). */
  title: ReactNode;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  /** `compact` is a dashed one-row note that sits inside a card; `default` is a page or panel state. */
  size?: "default" | "compact";
  /**
   * A wait screen (README 6.9): the state is centred and a ring turns around the mark until the
   * thing it waits for happens. Announced politely as a status. For the default size only.
   */
  busy?: boolean;
  className?: string;
}) {
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";

  return (
    <div
      className={cx(
        "tk-v1-empty-state",
        size === "compact" && "tk-v1-empty-state-compact",
        busy && "tk-v1-empty-state-busy",
        className,
      )}
      role={busy ? "status" : undefined}
      aria-live={busy ? "polite" : undefined}
      aria-busy={busy || undefined}
    >
      <span className="tk-v1-empty-mark" aria-hidden="true">
        {icon ?? <Inbox size={20} strokeWidth={1.75} aria-hidden="true" />}
      </span>
      {eyebrow ? <span className="tk-v1-micro-label">{eyebrow}</span> : null}
      <Heading>{title}</Heading>
      {description ? <p>{description}</p> : null}
      {action && <div className="tk-v1-empty-action">{action}</div>}
    </div>
  );
}

export function TkLoadingState({
  label,
  size = "page",
  className,
}: {
  label: string;
  size?: "page" | "inline";
  className?: string;
}) {
  return (
    <div
      className={cx("tk-v1-loading-state", `tk-v1-loading-state-${size}`, className)}
      role="status"
      aria-live="polite"
    >
      <span className="tk-v1-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export interface TkKbdProps extends HTMLAttributes<HTMLElement> {
  subtle?: boolean;
  children: ReactNode;
}

/** Crisp keyboard shortcut badge for toolbar, triage and command surfaces. */
export function TkKbd({ subtle = false, className, children, ...props }: TkKbdProps) {
  return (
    <kbd className={cx("tk-v1-kbd", subtle && "tk-v1-kbd-subtle", className)} {...props}>
      {children}
    </kbd>
  );
}
