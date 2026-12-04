import { useId, type ReactNode } from "react";
import { TkPanel, TkPanelBody } from "./Primitives.js";
import { TkText } from "./Text.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkTextPreviewSection {
  id: string;
  label: ReactNode;
  /** A muted note beside the label. */
  hint?: ReactNode;
  text: string;
  /** Test hook for the text element. */
  textTestId?: string;
}

export interface TkTextPreviewProps {
  /** Caption of the whole preview, also its accessible name. */
  label: string;
  sections: readonly TkTextPreviewSection[];
  /** Shown for a section whose text is empty. */
  emptyText?: string;
  className?: string;
}

/**
 * Read-only text shown in labelled blocks, in order, inside one scrolling surface: what a
 * composed value will look like, such as the text an AI will receive. The text keeps its line
 * breaks and wraps long words. The surface is bounded in height and scrolls inside itself.
 */
export function TkTextPreview({ label, sections, emptyText = "—", className }: TkTextPreviewProps) {
  const labelId = useId();

  return (
    <div className={cx("tk-v1-field", className)} role="group" aria-labelledby={labelId}>
      <span id={labelId} className="tk-v1-label">
        {label}
      </span>
      <TkPanel variant="subtle" padding="none" className="tk-v1-text-preview">
        <TkPanelBody scroll>
          <div className="tk-v1-text-preview-sections">
            {sections.map((section) => (
              <div key={section.id} className="tk-v1-text-preview-section">
                <div className="tk-v1-text-preview-label">
                  <strong>{section.label}</strong>
                  {section.hint ? <TkText tone="muted">{section.hint}</TkText> : null}
                </div>
                <pre className="tk-v1-text-preview-text" data-testid={section.textTestId}>
                  {section.text || emptyText}
                </pre>
              </div>
            ))}
          </div>
        </TkPanelBody>
      </TkPanel>
    </div>
  );
}
