import {
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type IframeHTMLAttributes,
  type ReactNode,
} from "react";
import { Check, Copy } from "lucide-react";
import "./tk-v1.css";
import { TkHoverTip, mergeTooltipAnchor, useTkTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkAiBubbleRole = "user" | "assistant";

export interface TkAiBubbleProps extends HTMLAttributes<HTMLDivElement> {
  /** `user` the seller's message, `assistant` the AI's reply. Each has its own tint. */
  role: TkAiBubbleRole;
}

/**
 * One message of the AI chat (README 6.67): a tinted bubble for the seller or the AI, up to 75% of
 * the thread wide. The page places the row (which side, spacing); the bubble owns look, text size
 * and wrapping. For the conversation between a seller and a creator use `TkChatMessage`.
 */
export function TkAiBubble({ role, className, children, ...props }: TkAiBubbleProps) {
  return (
    <div className={cx("tk-v1-ai-bubble", `tk-v1-ai-bubble-${role}`, className)} {...props}>
      {children}
    </div>
  );
}

export interface TkProseProps extends HTMLAttributes<HTMLDivElement> {
  /** A reply is still being written: a blinking caret follows its last line. */
  streaming?: boolean;
}

/**
 * Typography for rendered Markdown (README 6.67): paragraphs, lists, code, tables, quotes, links
 * and pictures inside the wrapper get one set of spacing, sizes and colours. Wrap the output of
 * `MarkdownMessage` in it, in a bubble or a file preview.
 */
export function TkProse({ streaming = false, className, children, ...props }: TkProseProps) {
  return (
    <div className={cx("tk-v1-prose", streaming && "tk-v1-prose-streaming", className)} {...props}>
      {children}
    </div>
  );
}

export interface TkCodeBlockProps extends HTMLAttributes<HTMLPreElement> {
  /** The text the copy button puts on the clipboard. */
  copyText: string;
  /** The copy button's accessible name and tooltip, worded by the caller. */
  copyLabel: string;
  /** The same, for the 1.5 seconds after a copy. */
  copiedLabel: string;
}

/**
 * A code block of rendered Markdown with a copy button in its corner that shows on hover
 * (README 6.67). Pass the `<code>` element as children.
 */
export function TkCodeBlock({
  copyText,
  copyLabel,
  copiedLabel,
  className,
  children,
  ...props
}: TkCodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );
  const label = copied ? copiedLabel : copyLabel;
  const { anchorProps, tooltip } = useTkTooltip({ label });
  return (
    <pre className={cx("tk-v1-code-block", className)} {...props}>
      {children}
      <button
        type="button"
        className={cx("tk-v1-code-block-copy", copied && "tk-v1-code-block-copy-done")}
        aria-label={label}
        {...mergeTooltipAnchor(anchorProps, {})}
        onClick={() => {
          void navigator.clipboard.writeText(copyText).then(() => {
            setCopied(true);
            timer.current = window.setTimeout(() => setCopied(false), 1500);
          });
        }}
      >
        {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
      </button>
      {tooltip}
    </pre>
  );
}

export type TkStatusDotTone = "success" | "danger" | "accent" | "muted";

export interface TkStatusDotProps extends HTMLAttributes<HTMLSpanElement> {
  /** `success` done, `danger` failed, `accent` running or current, `muted` a quiet mark (pinned). */
  tone: TkStatusDotTone;
}

/**
 * An 8px round mark that carries a state by colour (README 6.67): a tool call that finished or
 * failed, a pinned chat, a chat that is running. Colour alone does not say it: give the dot an
 * `aria-label`, or put the meaning in the text beside it. For a dot that pulses use `TkLiveDot`.
 */
export function TkStatusDot({ tone, className, ...props }: TkStatusDotProps) {
  return (
    <span className={cx("tk-v1-status-dot", `tk-v1-status-dot-${tone}`, className)} {...props} />
  );
}

export type TkFileRowVariant = "card" | "chip" | "tile";

export interface TkFileRowProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** `li` inside a list of rows. */
  as?: "div" | "li";
  /**
   * `card` a file a message carries (raised, up to 560px wide); `chip` a small row for a file that
   * is about to be sent; `tile` a pending upload with a picture and a caption.
   */
  variant?: TkFileRowVariant;
  /** `danger` outlines the row in the danger colour: the file did not upload. */
  tone?: "default" | "danger";
  /** A 56px picture or video of the file (`tile`): any `img` or `video` inside the row takes that size. */
  leading?: ReactNode;
  /** The file's name; a name too long for the line ends with an ellipsis. */
  name?: ReactNode;
  /** The tooltip of the name (the full path). */
  nameTitle?: string;
  /** Size or state, quiet, after the name. */
  meta?: ReactNode;
  /** Buttons at the end of the row (preview, download, remove): small ghost `TkButton`s. */
  actions?: ReactNode;
  /** The caption of a `tile`: lines of quiet text (name and size, upload state, error). */
  children?: ReactNode;
}

/** A file in the AI chat or in a message draft (README 6.67): name, size, and what to do with it. */
export function TkFileRow({
  as: Element = "div",
  variant = "card",
  tone = "default",
  leading,
  name,
  nameTitle,
  meta,
  actions,
  className,
  children,
  ...props
}: TkFileRowProps) {
  return (
    <Element
      className={cx(
        "tk-v1-file-row",
        `tk-v1-file-row-${variant}`,
        tone === "danger" && "tk-v1-file-row-danger",
        className,
      )}
      {...(props as HTMLAttributes<HTMLElement>)}
    >
      {leading}
      {name !== undefined ? (
        <TkHoverTip className="tk-v1-file-row-name" label={nameTitle}>
          {name}
        </TkHoverTip>
      ) : null}
      {meta !== undefined && meta !== null ? (
        <span className="tk-v1-file-row-meta">{meta}</span>
      ) : null}
      {children ? <div className="tk-v1-file-row-caption">{children}</div> : null}
      {actions ? <span className="tk-v1-file-row-actions">{actions}</span> : null}
    </Element>
  );
}

export type TkEmbedFrameProps = Omit<IframeHTMLAttributes<HTMLIFrameElement>, "title"> & {
  /** What the frame shows, for screen readers. */
  title: string;
};

/** A borderless frame for a document the browser draws itself (a PDF): full width, 65% of the window tall. */
export function TkEmbedFrame({ className, ...props }: TkEmbedFrameProps) {
  return <iframe className={cx("tk-v1-embed-frame", className)} {...props} />;
}
