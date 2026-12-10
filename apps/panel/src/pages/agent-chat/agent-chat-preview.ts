import type { AgentChatApi } from "../../api/agent-chat.js";

/**
 * Previewing a file of the chat's workspace. The backend names the preview kind and hands out a
 * short-lived signed URL; it converts nothing, so what the page renders is decided here:
 *
 * - images and PDF: the browser shows the URL natively;
 * - text, Markdown and JSON: fetched as text;
 * - CSV: fetched and drawn as a table;
 * - xlsx: read in the browser with SheetJS (`xlsx`, loaded on first use) and drawn as tables;
 * - anything else (Word, unknown): download only.
 */

/** Bytes of a text-like file the page reads; larger files are offered as a download instead. */
export const MAX_PREVIEW_TEXT_BYTES = 2 * 1024 * 1024;
/** Rows of a table shown; the rest is in the download. */
export const MAX_PREVIEW_ROWS = 500;
const MAX_PREVIEW_SHEETS = 10;

export interface PreviewSheet {
  name: string;
  rows: string[][];
  /** Rows beyond {@link MAX_PREVIEW_ROWS} were left out. */
  truncated: boolean;
}

export type PreviewContent =
  | { kind: "image"; url: string }
  | { kind: "pdf"; url: string }
  | { kind: "text"; text: string }
  | { kind: "markdown"; text: string }
  | { kind: "json"; text: string }
  | { kind: "table"; sheets: PreviewSheet[] }
  /** No preview: Word documents, unknown types, and text files too large to read here. */
  | { kind: "download"; reason: "unsupported" | "too-large" };

type FetchLike = (url: string) => Promise<Pick<Response, "ok" | "status" | "text" | "arrayBuffer">>;
type XlsxModule = typeof import("xlsx");

export interface PreviewDeps {
  fetch?: FetchLike;
  loadXlsx?: () => Promise<XlsxModule>;
}

/** RFC 4180: quoted fields, doubled quotes, CR/LF/CRLF row ends. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const input = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[i + 1] === "\n") i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += char;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function sheetOf(name: string, rows: string[][]): PreviewSheet {
  return { name, rows: rows.slice(0, MAX_PREVIEW_ROWS), truncated: rows.length > MAX_PREVIEW_ROWS };
}

async function fetchChecked(fetchImpl: FetchLike, url: string) {
  const response = await fetchImpl(url);
  if (!response.ok) throw new Error(`Could not read the file: ${response.status}`);
  return response;
}

/** Everything the preview window needs for one file. */
export async function loadPreview(
  api: Pick<AgentChatApi, "preview">,
  sessionId: string,
  path: string,
  deps: PreviewDeps = {},
): Promise<{ name: string; contentType: string; content: PreviewContent }> {
  const fetchImpl: FetchLike = deps.fetch ?? ((url) => fetch(url));
  const { file, url } = await api.preview(sessionId, path);
  const base = { name: file.name, contentType: file.contentType };
  const sizeBytes = file.sizeBytes ?? 0;

  switch (file.previewKind) {
    case "IMAGE":
      return { ...base, content: { kind: "image", url } };
    case "PDF":
      return { ...base, content: { kind: "pdf", url } };
    case "TEXT":
    case "MARKDOWN":
    case "JSON":
    case "CSV": {
      if (sizeBytes > MAX_PREVIEW_TEXT_BYTES) return { ...base, content: { kind: "download", reason: "too-large" } };
      const text = await (await fetchChecked(fetchImpl, url)).text();
      if (file.previewKind === "CSV") return { ...base, content: { kind: "table", sheets: [sheetOf(file.name, parseCsv(text))] } };
      if (file.previewKind === "JSON") {
        // Invalid JSON is still a text file: show it as it is.
        let shown = text;
        try {
          shown = JSON.stringify(JSON.parse(text), null, 2);
        } catch {
          shown = text;
        }
        return { ...base, content: { kind: "json", text: shown } };
      }
      return { ...base, content: { kind: file.previewKind === "MARKDOWN" ? "markdown" : "text", text } };
    }
    case "XLSX": {
      if (sizeBytes > MAX_PREVIEW_TEXT_BYTES * 5) return { ...base, content: { kind: "download", reason: "too-large" } };
      const buffer = await (await fetchChecked(fetchImpl, url)).arrayBuffer();
      const XLSX = await (deps.loadXlsx ?? (() => import("xlsx")))();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheets = workbook.SheetNames.slice(0, MAX_PREVIEW_SHEETS).map((name) => {
        const rows = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[name], { header: 1, defval: "", raw: false });
        return sheetOf(name, rows.map((row) => row.map((cell) => String(cell ?? ""))));
      });
      return { ...base, content: { kind: "table", sheets } };
    }
    default:
      return { ...base, content: { kind: "download", reason: "unsupported" } };
  }
}

/** Start a browser download of a signed URL (the backend's URL forces `attachment`). */
export function startDownload(url: string, name: string): void {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}
