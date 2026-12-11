import { useId, type HTMLAttributes, type ReactNode } from "react";
import { Info } from "lucide-react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkRecipientPreviewProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** What this shows, from the recipient's side: "What the creator sees in the invitation". */
  label: ReactNode;
  /** The message as the recipient receives it. Line breaks are kept. */
  children: ReactNode;
  /** Something sent along with the message, normally a `TkProductCard size="sm"`. */
  attachment?: ReactNode;
  /** A small note under the bubble (what the preview does not show). */
  footnote?: ReactNode;
}

/**
 * A message bubble with a caption: what the other side will actually receive. Used beside the editor
 * that writes the message, and for example conversations. It is a `figure` captioned by `label`.
 */
export function TkRecipientPreview({
  label,
  children,
  attachment,
  footnote,
  className,
  ...props
}: TkRecipientPreviewProps) {
  const labelId = useId();
  return (
    <figure
      {...props}
      className={cx("tk-v1-recipient-preview", className)}
      aria-labelledby={labelId}
    >
      <figcaption id={labelId} className="tk-v1-recipient-preview-label">
        <Info size={14} aria-hidden="true" />
        {label}
      </figcaption>
      <div className="tk-v1-recipient-preview-bubble">{children}</div>
      {attachment ? <div className="tk-v1-recipient-preview-attachment">{attachment}</div> : null}
      {footnote ? <p className="tk-v1-recipient-preview-footnote">{footnote}</p> : null}
    </figure>
  );
}
