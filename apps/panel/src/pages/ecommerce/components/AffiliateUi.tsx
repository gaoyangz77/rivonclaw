import type { ReactNode } from "react";
import {
  TkModal,
  type TkModalSize,
  TkPageFrame,
  TkPageHeader,
  TkToolbar,
} from "../../../components/design-system/index.js";

function classes(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function AffiliatePageFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <TkPageFrame className={classes("affiliate-page-shell", "affiliate-page-frame", className)}>
      {children}
    </TkPageFrame>
  );
}

export function AffiliatePageHeader({
  title,
  subtitle,
  eyebrow,
  actions,
  className,
  tutorialId,
  "data-tutorial-id": dataTutorialId,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  className?: string;
  tutorialId?: string;
  "data-tutorial-id"?: string;
}) {
  return (
    <TkPageHeader
      className={classes("affiliate-page-hero", "affiliate-page-header", className)}
      data-tutorial-id={dataTutorialId ?? tutorialId}
      title={title}
      description={subtitle}
      eyebrow={eyebrow}
      actions={actions}
      actionsClassName="affiliate-page-header-actions"
    />
  );
}

export function AffiliateToolbar({
  children,
  className,
  tutorialId,
  "data-tutorial-id": dataTutorialId,
}: {
  children: ReactNode;
  className?: string;
  tutorialId?: string;
  "data-tutorial-id"?: string;
}) {
  return (
    <TkToolbar
      variant="open"
      className={classes("affiliate-toolbar", className)}
      data-tutorial-id={dataTutorialId ?? tutorialId}
    >
      {children}
    </TkToolbar>
  );
}

export function AffiliateDetailModal({
  children,
  onClose,
  ariaLabel,
  ariaLabelledBy,
  className,
  backdropClassName,
  tutorialId,
  size,
}: {
  children: ReactNode;
  onClose: () => void;
  /** The dialog's width step (README 6.19): `2xl` a creator, `xl` an AI action or a hand-off. */
  size: TkModalSize;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  className?: string;
  backdropClassName?: string;
  tutorialId?: string;
}) {
  return (
    <TkModal
      isOpen
      onClose={onClose}
      title={ariaLabel ?? "Affiliate detail"}
      hideHeader
      padding="none"
      size={size}
      className={classes("affiliate-detail-modal", className)}
      backdropClassName={classes("affiliate-detail-modal-backdrop", backdropClassName)}
      ariaLabel={ariaLabel}
      ariaLabelledBy={ariaLabelledBy}
      data-tutorial-id={tutorialId}
    >
      {children}
    </TkModal>
  );
}

export type AffiliateEntityCardVariant = "listing" | "embedded" | "compact";

export function affiliateEntityCardClassName(
  variant: AffiliateEntityCardVariant,
  interactive = false,
  className?: string,
): string {
  return classes(
    "affiliate-entity-card",
    `affiliate-entity-card-${variant}`,
    interactive && "is-interactive",
    className,
  );
}
