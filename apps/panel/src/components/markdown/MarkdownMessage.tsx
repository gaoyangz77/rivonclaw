import { useCallback, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactElement, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Check, Copy, Download } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkCjkFriendly from "remark-cjk-friendly";
import remarkGfm from "remark-gfm";
import { TkButton, TkChatTableCard, TkCodeBlock } from "../design-system/index.js";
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

function readTableMatrix(tableEl: HTMLTableElement): string[][] {
  return Array.from(tableEl.querySelectorAll("tr")).map((tr) =>
    Array.from(tr.querySelectorAll("th, td")).map((cell) => (cell.textContent ?? "").trim()),
  );
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

function ActionableMarkdownTable({ children }: { children?: ReactNode }) {
  const { t } = useTranslation();
  const tableRef = useRef<HTMLTableElement>(null);
  const [copied, setCopied] = useState(false);
  const [rowCount, setRowCount] = useState(0);

  // The body grows while a reply streams in, so the count is read after every render.
  useLayoutEffect(() => {
    const next = tableRef.current?.tBodies[0]?.rows.length ?? 0;
    if (next !== rowCount) setRowCount(next);
  });

  const handleCopyTsv = useCallback(() => {
    const tableEl = tableRef.current;
    if (!tableEl) return;
    const tsv = readTableMatrix(tableEl)
      .map((row) => row.join("\t"))
      .join("\n");
    navigator.clipboard?.writeText(tsv).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }).catch(() => {});
  }, []);

  const handleExportCsv = useCallback(() => {
    const tableEl = tableRef.current;
    if (!tableEl) return;
    const csv =
      "\uFEFF" +
      readTableMatrix(tableEl)
        .map((row) => row.map(escapeCsvCell).join(","))
        .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tk-copilot-table.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  return (
    <TkChatTableCard
      tableRef={tableRef}
      meta={rowCount > 0 ? t("agentChat.table.rows", { count: rowCount }) : undefined}
      toolbar={
        <>
          <TkButton
            size="sm"
            variant="ghost"
            className={`tk-v1-chat-table-btn${copied ? " is-done" : ""}`}
            leadingIcon={copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
            onClick={handleCopyTsv}
          >
            {copied ? t("agentChat.copied") : t("agentChat.table.copy")}
          </TkButton>
          <TkButton
            size="sm"
            variant="ghost"
            className="tk-v1-chat-table-btn"
            leadingIcon={<Download size={12} aria-hidden="true" />}
            onClick={handleExportCsv}
          >
            {t("agentChat.table.exportCsv")}
          </TkButton>
        </>
      }
    >
      {children}
    </TkChatTableCard>
  );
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
// remark-cjk-friendly: CommonMark decides whether `**` opens or closes emphasis by English word
// boundaries, so `建立**“清单”**里` (bold that starts or ends with Chinese punctuation next to a Han
// character) stayed literal asterisks. The plugin applies the CJK-aware rule.
const mdRemarkPlugins = [remarkGfm, remarkCjkFriendly];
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
  /** Enables the data table tools (copy as TSV, export CSV). */
  enableActionableBlocks?: boolean;
}

export function MarkdownMessage({
  text,
  onLinkClick,
  enableActionableBlocks = false,
}: MarkdownMessageProps) {
  // The latest handler is read through a ref so the component map keeps one identity while the
  // handler is re-created on every render; a new identity would remount the whole message.
  const onLinkClickRef = useRef(onLinkClick);
  onLinkClickRef.current = onLinkClick;
  const takesLinks = onLinkClick !== undefined;
  const components = useMemo(() => {
    if (!takesLinks && !enableActionableBlocks) return mdComponents;
    return {
      ...mdComponents,
      ...(takesLinks
        ? {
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
        : {}),
      ...(enableActionableBlocks
        ? {
            table: ({ children }: { children?: ReactNode }) => (
              <ActionableMarkdownTable>{children}</ActionableMarkdownTable>
            ),
          }
        : {}),
    };
  }, [takesLinks, enableActionableBlocks]);
  return (
    <ReactMarkdown remarkPlugins={mdRemarkPlugins} components={components}>
      {text}
    </ReactMarkdown>
  );
}
