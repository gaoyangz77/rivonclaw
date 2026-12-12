import { createElement, forwardRef, type HTMLAttributes, type ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/**
 * The scroll area of a conversation read as a record (README 6.65): the messages between a seller
 * and a creator, newest at the bottom. It scrolls on its own and takes the keyboard focus ring.
 * Not the composer-side chat of the AI page.
 */
export interface TkChatThreadProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * The thread fills a surface that already has a frame (a conversation panel with its composer
   * below): no border, fill or radius of its own, and a wider inset.
   */
  bare?: boolean;
}

export const TkChatThread = forwardRef<HTMLDivElement, TkChatThreadProps>(function TkChatThread(
  { bare = false, className, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("tk-v1-chat-thread", bare && "tk-v1-chat-thread-bare", className)}
      {...props}
    >
      {children}
    </div>
  );
});

export type TkChatMessageSide = "start" | "end" | "center";

/**
 * `routine` is a message the AI sends all the time (it fades and reads two lines); `summary` is the
 * AI's written summary of the conversation (teal, with a `heading`); `note` is a system line in a
 * pill, centred.
 */
export type TkChatMessageTone = "default" | "routine" | "summary" | "note";

/**
 * How the bubble is sized: `fill` takes most of the thread (default), `content` is as wide as its
 * text up to a readable line, `card` holds cards (a product, an order), `media` holds one picture or
 * video.
 */
export type TkChatMessageFit = "fill" | "content" | "card" | "media";

export interface TkChatMessageProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** `start` the other party (the creator), `end` the seller side, `center` a system note. */
  side?: TkChatMessageSide;
  /** The quiet line above the text: direction, time, who sent it. */
  meta?: ReactNode;
  /** The message text; line breaks are kept. */
  text?: ReactNode;
  tone?: TkChatMessageTone;
  fit?: TkChatMessageFit;
  /** A line above everything, in the tone's colour ("Summary"), with `headingMeta` at its end. */
  heading?: ReactNode;
  headingMeta?: ReactNode;
  /** A quiet line under everything ("Based on 12 messages"). */
  foot?: ReactNode;
  /** Cards for what the message points at (a product, a sample application). */
  children?: ReactNode;
}

/** One message: a bubble that sits on the side of whoever said it. */
export function TkChatMessage({
  side = "start",
  meta,
  text,
  tone = "default",
  fit = "fill",
  heading,
  headingMeta,
  foot,
  className,
  children,
  ...props
}: TkChatMessageProps) {
  return (
    <div
      className={cx(
        "tk-v1-chat-message",
        `tk-v1-chat-message-${side}`,
        tone !== "default" && `tk-v1-chat-message-${tone}`,
        fit !== "fill" && `tk-v1-chat-message-fit-${fit}`,
        className,
      )}
      {...props}
    >
      {heading ? (
        <div className="tk-v1-chat-message-heading">
          <span>{heading}</span>
          {headingMeta ? <small>{headingMeta}</small> : null}
        </div>
      ) : null}
      {meta ? <div className="tk-v1-chat-message-meta">{meta}</div> : null}
      {text ? <div className="tk-v1-chat-message-text">{text}</div> : null}
      {children}
      {foot ? <div className="tk-v1-chat-message-foot">{foot}</div> : null}
    </div>
  );
}

/** The translation of a message under its text: a quiet label and the translated text. */
export function TkChatTranslation({
  label,
  className,
  children,
  ...props
}: Omit<HTMLAttributes<HTMLDivElement>, "children"> & { label: string; children: ReactNode }) {
  return (
    <div className={cx("tk-v1-chat-translation", className)} {...props}>
      <span className="tk-v1-chat-translation-label">{label}</span>
      <div>{children}</div>
    </div>
  );
}

/** A column of `TkChatRefCard`s under a message (or under an event), 8px apart. */
export function TkChatRefStack({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-chat-ref-stack", className)} {...props}>
      {children}
    </div>
  );
}

export type TkChatRefTone = "product" | "sample" | "collaboration";

export interface TkChatRefCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** What the card points at; it tints the card. */
  tone: TkChatRefTone;
  /** A 52px picture (a product cover) or a letter tile. Leave it out for a card of text only. */
  leading?: ReactNode;
  as?: "div" | "article";
}

/**
 * A small card inside a message that points at a product, a sample application or a collaboration:
 * a 52px lead (picture or letter) and the label, status and ids beside it.
 */
export function TkChatRefCard({
  tone,
  leading,
  as = "div",
  className,
  children,
  ...props
}: TkChatRefCardProps) {
  return createElement(
    as,
    {
      className: cx(
        "tk-v1-chat-ref-card",
        `tk-v1-chat-ref-card-${tone}`,
        !leading && "tk-v1-chat-ref-card-plain",
        className,
      ),
      ...props,
    },
    leading ? <div className="tk-v1-chat-ref-lead">{leading}</div> : null,
    <div className="tk-v1-chat-ref-body">{children}</div>,
  );
}

/** The quiet chips under a message (the files and ids it carries). */
export function TkChatChips({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-chat-chips", className)} {...props}>
      {children}
    </div>
  );
}
