import { useEffect, useId, useRef, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
// Imported from the module rather than the design-system barrel: the barrel
// re-exports `Overlays`, which imports this file, and that cycle would bite at
// module-init time.
import { TkPrivate } from "../design-system/Privacy.js";
import { useTkExitPresence } from "../design-system/MotionPrimitives.js";
import { ModalDismissContext } from "./modal-dismiss-context.js";

const openModalStack: string[] = [];
let documentOverflowBeforeModal = "";
let bodyOverflowBeforeModal = "";

/** How long a closing dialog stays on screen to play its exit (README 6.8); `overlays.css` matches it. */
const MODAL_EXIT_MS = 140;

/**
 * Dialog width (README 6.19): `sm` 440 a confirmation, `md` 560 a short form, `lg` 760 a form with
 * two columns or a preview table, `xl` 960 an editor, `2xl` 1200 a record detail. The widths are the
 * `--tk-v1-modal-width-*` tokens.
 */
export type ModalSize = "sm" | "md" | "lg" | "xl" | "2xl";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackdropClose?: () => void;
  title: string;
  /**
   * Whether the visible title is sensitive text that privacy mode must mask.
   *
   * Only the rendered `<h2>` is marked. `title` stays a plain string because it
   * doubles as the dialog's accessible label, which a screen reader speaks to
   * its own operator and no onlooker can read — masking that would cost a blind
   * operator the name and buy no privacy.
   */
  titleSensitive?: boolean;
  headerContent?: ReactNode;
  /** Optional content that shares one scroll region with the modal body while the title stays fixed. */
  bodyLeadContent?: ReactNode;
  children: ReactNode;
  /** The dialog's width from the shared scale; see {@link ModalSize}. When given, `maxWidth` is ignored. */
  size?: ModalSize;
  /**
   * @deprecated Pass `size` instead. A pixel width chosen per dialog is what README 6.19 retires;
   * it keeps working only until every caller has moved to `size`.
   */
  maxWidth?: number;
  /** Omit the visible title bar while retaining the title as the dialog's accessible label. */
  hideHeader?: boolean;
  hideCloseButton?: boolean;
  /** When true, clicking the backdrop overlay will not trigger onClose. */
  preventBackdropClose?: boolean;
  /** When true, pressing Escape will not trigger onClose. */
  preventEscapeClose?: boolean;
  className?: string;
  backdropClassName?: string;
  closeLabel?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  "data-tutorial-id"?: string;
  padding?: "default" | "none";
  /** Render against document.body so the modal is independent of transformed or clipped parents. */
  portal?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  onBackdropClose,
  title,
  titleSensitive = false,
  headerContent,
  bodyLeadContent,
  children,
  size,
  maxWidth,
  hideHeader = false,
  hideCloseButton,
  preventBackdropClose,
  preventEscapeClose,
  className,
  backdropClassName,
  closeLabel = "Close",
  ariaLabel,
  ariaLabelledBy,
  "data-tutorial-id": dataTutorialId,
  padding = "default",
  portal = true,
}: ModalProps) {
  const mouseDownOnBackdrop = useRef(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const preventEscapeCloseRef = useRef(Boolean(preventEscapeClose));
  preventEscapeCloseRef.current = Boolean(preventEscapeClose);
  const titleId = useId();
  const { present, closing } = useTkExitPresence(isOpen, MODAL_EXIT_MS);
  // The dialog's last open render, replayed while it leaves: a caller that clears its data as it
  // closes (`isOpen={!!record}`) would otherwise empty the dialog during its exit.
  const lastOpenDialogRef = useRef<ReactElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    openModalStack.push(titleId);
    if (openModalStack.length === 1) {
      documentOverflowBeforeModal = document.documentElement.style.overflow;
      bodyOverflowBeforeModal = document.body.style.overflow;
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    }
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const content = contentRef.current;
    const focusableSelector =
      "a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), summary, [role='button']:not([aria-disabled='true']), [tabindex]:not([tabindex='-1'])";
    const focusable = content?.querySelector<HTMLElement>(focusableSelector);
    (focusable ?? content)?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (openModalStack.at(-1) !== titleId) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (!preventEscapeCloseRef.current) {
          onCloseRef.current();
        }
        return;
      }
      if (event.key !== "Tab" || !content) return;
      const items = Array.from(content.querySelectorAll<HTMLElement>(focusableSelector));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      const stackIndex = openModalStack.lastIndexOf(titleId);
      if (stackIndex >= 0) openModalStack.splice(stackIndex, 1);
      if (openModalStack.length === 0) {
        document.documentElement.style.overflow = documentOverflowBeforeModal;
        document.body.style.overflow = bodyOverflowBeforeModal;
      }
      previousFocus?.focus();
    };
  }, [isOpen, titleId]);

  if (!present) {
    lastOpenDialogRef.current = null;
    return null;
  }

  const dialog =
    closing && lastOpenDialogRef.current ? (
      lastOpenDialogRef.current
    ) : (
      <div
        ref={contentRef}
        className={`modal-content tk-v1-modal tk-v1-modal-padding-${padding}${size ? ` tk-v1-modal-size-${size}` : ""}${className ? ` ${className}` : ""}`}
        style={!size && maxWidth ? { maxWidth: `${maxWidth}px` } : undefined}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel ?? (hideHeader ? title : undefined)}
        aria-labelledby={ariaLabelledBy ?? (hideHeader ? undefined : titleId)}
        data-tutorial-id={dataTutorialId}
        tabIndex={-1}
      >
        {!hideHeader && (
          <div className="modal-header">
            <div className="modal-header-main">
              <h2 id={titleId} className="modal-title">
                {titleSensitive ? <TkPrivate>{title}</TkPrivate> : title}
              </h2>
              {headerContent}
            </div>
            {!hideCloseButton && (
              <button onClick={onClose} className="modal-close-btn" aria-label={closeLabel}>
                ×
              </button>
            )}
          </div>
        )}
        <ModalDismissContext.Provider
          value={{ onClose, closeLabel, hideCloseButton: hideCloseButton === true }}
        >
          {bodyLeadContent ? (
            <div className="modal-scroll-region">
              {bodyLeadContent}
              {children}
            </div>
          ) : (
            children
          )}
        </ModalDismissContext.Provider>
      </div>
    );
  if (!closing) lastOpenDialogRef.current = dialog;

  const modal = (
    <div
      className={`modal-backdrop${backdropClassName ? ` ${backdropClassName}` : ""}`}
      role="presentation"
      // Leaving (README 6.8): the exit plays for MODAL_EXIT_MS, inert and hidden from assistive
      // technology, then the dialog unmounts.
      data-state={closing ? "closed" : "open"}
      aria-hidden={closing || undefined}
      inert={closing || undefined}
      onMouseDown={(e) => {
        mouseDownOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (closing) return;
        if (!preventBackdropClose && e.target === e.currentTarget && mouseDownOnBackdrop.current) {
          (onBackdropClose ?? onClose)();
        }
        mouseDownOnBackdrop.current = false;
      }}
    >
      {dialog}
    </div>
  );

  return portal ? createPortal(modal, document.body) : modal;
}
