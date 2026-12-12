import { useMemo, useRef, type MouseEvent, type ReactElement, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { TkCodeBlock } from "../design-system/index.js";
import { MediaPreview } from "../media/MediaGallery.js";

/** Extract plain text from React children (recursively). */
function extractChildText(node: ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (!node) return "";
  if (Array.isArray(node)) return node.map(extractChildText).join("");
  if (typeof node === "object" && "props" in node) {
    return extractChildText((node as ReactElement<{ children?: ReactNode }>).props.children);
  }
  return "";
}

function MarkdownCodeBlock({ children }: { children?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <TkCodeBlock
      copyText={extractChildText(children)}
      copyLabel={t("common.copy")}
      copiedLabel={t("common.copied")}
    >
      {children}
    </TkCodeBlock>
  );
}

/** Module-level constants to avoid re-creation on every render. */
const mdRemarkPlugins = [remarkGfm];
const mdComponents = {
  // A picture in a message opens the shared viewer; inside a conversation's `MediaGallery` it can
  // switch to the conversation's other pictures.
  img: ({ alt, src }: { alt?: string; src?: string }) =>
    src ? (
      <MediaPreview item={{ kind: "image", src, alt: alt ?? "" }}>
        <img src={src} alt={alt ?? ""} className="chat-bubble-img" />
      </MediaPreview>
    ) : null,
  a: ({ href, children }: { href?: string; children?: ReactNode }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
  pre: MarkdownCodeBlock,
};

export type MarkdownLinkClick = (href: string, event: MouseEvent<HTMLAnchorElement>) => void;

export interface MarkdownMessageProps {
  text: string;
  /** Lets a page take over a link click (it may call `event.preventDefault()`). Absent: links behave as before. */
  onLinkClick?: MarkdownLinkClick;
}

export function MarkdownMessage({ text, onLinkClick }: MarkdownMessageProps) {
  // The latest handler is read through a ref so the component map keeps one identity while the
  // handler is re-created on every render; a new identity would remount the whole message.
  const onLinkClickRef = useRef(onLinkClick);
  onLinkClickRef.current = onLinkClick;
  const takesLinks = onLinkClick !== undefined;
  const components = useMemo(
    () =>
      takesLinks
        ? {
            ...mdComponents,
            a: ({ href, children }: { href?: string; children?: ReactNode }) => (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => {
                  if (href !== undefined) onLinkClickRef.current?.(href, event);
                }}
              >
                {children}
              </a>
            ),
          }
        : mdComponents,
    [takesLinks],
  );
  return (
    <ReactMarkdown remarkPlugins={mdRemarkPlugins} components={components}>
      {text}
    </ReactMarkdown>
  );
}
