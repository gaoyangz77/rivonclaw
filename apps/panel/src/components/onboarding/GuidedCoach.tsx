import { TkButton } from "../design-system/index.js";
import "./GuidedCoach.css";

/**
 * The guided-tour highlight lives in the Design System (`TkGuidedFocus`, README 6.34). The wizards
 * keep importing it from here under its original names.
 */
export {
  TkGuidedFocus as GuidedFocus,
  type TkGuidedCoachProps as GuidedCoachCardProps,
} from "../design-system/index.js";

interface GuidedBackButtonProps {
  label: string;
  onClick: () => void;
  "data-testid"?: string;
}

/** Flush-left back link placed in a guided wizard modal header's top-left eyebrow slot. */
export function GuidedBackButton({
  label,
  onClick,
  "data-testid": testId,
}: GuidedBackButtonProps) {
  return (
    <TkButton
      type="button"
      variant="ghost"
      size="sm"
      className="guided-header-back-btn"
      onClick={onClick}
      data-testid={testId}
    >
      {label}
    </TkButton>
  );
}
