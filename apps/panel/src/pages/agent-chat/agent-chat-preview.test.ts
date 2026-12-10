import * as XLSX from "xlsx";
import { describe, expect, it, vi } from "vitest";
import { MAX_PREVIEW_ROWS, MAX_PREVIEW_TEXT_BYTES, loadPreview, parseCsv } from "./agent-chat-preview.js";

type Kind = "IMAGE" | "PDF" | "TEXT" | "MARKDOWN" | "JSON" | "CSV" | "XLSX" | "DOCX" | "UNSUPPORTED";

function setup(kind: Kind, body: string | ArrayBuffer = "", sizeBytes = 100, name = "file") {
  const api = {
    preview: vi.fn(async (_sessionId: string, path: string) => ({
      file: { path, name, sizeBytes, contentType: "x/y", previewKind: kind },
      url: `https://signed.example/${name}?sig=1`,
    })),
  };
  const fetch = vi.fn(async () => ({
    ok: true,
    status: 200,
    text: async () => (typeof body === "string" ? body : ""),
    arrayBuffer: async () => (typeof body === "string" ? new ArrayBuffer(0) : body),
  }));
  return { api, fetch };
}

describe("loadPreview", () => {
  it("shows an image from its signed URL without fetching it", async () => {
    const { api, fetch } = setup("IMAGE", "", 100, "chart.png");
    const loaded = await loadPreview(api as never, "s1", "outputs/chart.png", { fetch });
    expect(api.preview).toHaveBeenCalledWith("s1", "outputs/chart.png");
    expect(loaded.content).toEqual({ kind: "image", url: "https://signed.example/chart.png?sig=1" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("shows a PDF from its signed URL without fetching it", async () => {
    const { api, fetch } = setup("PDF", "", 100, "report.pdf");
    const loaded = await loadPreview(api as never, "s1", "outputs/report.pdf", { fetch });
    expect(loaded.content).toEqual({ kind: "pdf", url: "https://signed.example/report.pdf?sig=1" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("reads a text file as text", async () => {
    const { api, fetch } = setup("TEXT", "line one\nline two", 17, "notes.txt");
    const loaded = await loadPreview(api as never, "s1", "outputs/notes.txt", { fetch });
    expect(loaded.content).toEqual({ kind: "text", text: "line one\nline two" });
    expect(fetch).toHaveBeenCalledWith("https://signed.example/notes.txt?sig=1");
  });

  it("reads a Markdown file as Markdown", async () => {
    const { api, fetch } = setup("MARKDOWN", "# Title\n\n- a\n- b", 16, "plan.md");
    const loaded = await loadPreview(api as never, "s1", "outputs/plan.md", { fetch });
    expect(loaded.content).toEqual({ kind: "markdown", text: "# Title\n\n- a\n- b" });
  });

  it("pretty-prints JSON, and shows invalid JSON as the text it is", async () => {
    const good = setup("JSON", '{"a":1,"b":[2,3]}', 17, "data.json");
    expect(((await loadPreview(good.api as never, "s1", "outputs/data.json", { fetch: good.fetch })).content as { text: string }).text).toBe(
      '{\n  "a": 1,\n  "b": [\n    2,\n    3\n  ]\n}',
    );
    const bad = setup("JSON", '{"a":', 5, "broken.json");
    expect((await loadPreview(bad.api as never, "s1", "outputs/broken.json", { fetch: bad.fetch })).content).toEqual({ kind: "json", text: '{"a":' });
  });

  it("draws a CSV as a table, keeping quoted commas and line breaks", async () => {
    const csv = 'name,note\r\n"Smith, J","two\nlines"\r\nLee,"say ""hi"""\r\n';
    const { api, fetch } = setup("CSV", csv, csv.length, "people.csv");
    const loaded = await loadPreview(api as never, "s1", "outputs/people.csv", { fetch });
    expect(loaded.content).toEqual({
      kind: "table",
      sheets: [
        {
          name: "people.csv",
          rows: [
            ["name", "note"],
            ["Smith, J", "two\nlines"],
            ["Lee", 'say "hi"'],
          ],
          truncated: false,
        },
      ],
    });
  });

  it("cuts a long CSV at the row limit and says so", async () => {
    const csv = Array.from({ length: MAX_PREVIEW_ROWS + 20 }, (_, i) => `row${i},${i}`).join("\n");
    const { api, fetch } = setup("CSV", csv, csv.length, "long.csv");
    const content = (await loadPreview(api as never, "s1", "outputs/long.csv", { fetch })).content;
    expect(content.kind === "table" && content.sheets[0]).toMatchObject({ truncated: true });
    expect(content.kind === "table" && content.sheets[0].rows).toHaveLength(MAX_PREVIEW_ROWS);
  });

  it("reads every sheet of an xlsx workbook in the browser, loading the library on demand", async () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["sku", "qty"], ["A-1", 3], ["B-2", 5]]), "Stock");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["total"], [8]]), "Totals");
    const bytes = XLSX.write(workbook, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
    const { api, fetch } = setup("XLSX", bytes, bytes.byteLength, "stock.xlsx");
    const loadXlsx = vi.fn(async () => XLSX);
    const loaded = await loadPreview(api as never, "s1", "outputs/stock.xlsx", { fetch, loadXlsx });
    expect(loadXlsx).toHaveBeenCalledOnce();
    expect(loaded.content).toEqual({
      kind: "table",
      sheets: [
        { name: "Stock", rows: [["sku", "qty"], ["A-1", "3"], ["B-2", "5"]], truncated: false },
        { name: "Totals", rows: [["total"], ["8"]], truncated: false },
      ],
    });
  });

  it("offers a Word document as a download only", async () => {
    const { api, fetch } = setup("DOCX", "", 100, "brief.docx");
    const loaded = await loadPreview(api as never, "s1", "outputs/brief.docx", { fetch });
    expect(loaded.content).toEqual({ kind: "download", reason: "unsupported" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("offers an unknown type as a download only", async () => {
    const { api } = setup("UNSUPPORTED", "", 100, "blob.bin");
    expect((await loadPreview(api as never, "s1", "outputs/blob.bin", {})).content).toEqual({ kind: "download", reason: "unsupported" });
  });

  it("offers a text file that is too large as a download instead of reading it", async () => {
    const { api, fetch } = setup("TEXT", "", MAX_PREVIEW_TEXT_BYTES + 1, "huge.log");
    const loaded = await loadPreview(api as never, "s1", "outputs/huge.log", { fetch });
    expect(loaded.content).toEqual({ kind: "download", reason: "too-large" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("fails loudly when the signed URL cannot be read", async () => {
    const { api } = setup("TEXT", "", 10, "a.txt");
    const fetch = vi.fn(async () => ({ ok: false, status: 403, text: async () => "", arrayBuffer: async () => new ArrayBuffer(0) }));
    await expect(loadPreview(api as never, "s1", "outputs/a.txt", { fetch })).rejects.toThrow("403");
  });
});

describe("parseCsv", () => {
  it("handles a byte-order mark, a missing final newline and an empty last field", () => {
    expect(parseCsv("﻿a,b\n1,")).toEqual([["a", "b"], ["1", ""]]);
  });
});
