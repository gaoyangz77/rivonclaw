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
export const TkChatThread = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function TkChatThread({ className, children, ...props }, ref) {
    return (
      <div ref={ref} className={cx("tk-v1-chat-thread", className)} {...props}>
        {children}
      </div>
    );
  },
);

export type TkChatMessageSide = "start" | "end" | "center";

export interface TkChatMessageProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** `start` the other party (the creator), `end` the seller side, `center` a system note. */
  side?: TkChatMessageSide;
  /** The quiet line above the text: direction, time, who sent it. */
  meta?: ReactNode;
  /** The message text; line breaks are kept. */
  text?: ReactNode;
  /** Cards for what the message points at (a product, a sample application). */
  children?: ReactNode;
}

/** One message: a bubble that sits on the side of whoever said it. */
export function TkChatMessage({
  side = "start",
  meta,
  text,
  className,
  children,
  ...props
}: TkChatMessageProps) {
  return (
    <div className={cx("tk-v1-chat-message", `tk-v1-chat-message-${side}`, className)} {...props}>
      {meta ? <div className="tk-v1-chat-message-meta">{meta}</div> : null}
      {text ? <div className="tk-v1-chat-message-text">{text}</div> : null}
      {children}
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
