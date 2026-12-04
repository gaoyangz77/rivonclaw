import { describe, expect, it } from "vitest";
import { workspaceFileFromHref } from "./agent-chat-links.js";

describe("workspaceFileFromHref", () => {
  it("reads a relative link as a workspace file named by its last segment", () => {
    expect(workspaceFileFromHref("outputs/a.xlsx")).toEqual({ path: "outputs/a.xlsx", name: "a.xlsx" });
    expect(workspaceFileFromHref("./a.xlsx")).toEqual({ path: "a.xlsx", name: "a.xlsx" });
    expect(workspaceFileFromHref("/output/a.xlsx")).toEqual({ path: "output/a.xlsx", name: "a.xlsx" });
  });

  it("decodes a percent-encoded Chinese name and drops a query or hash", () => {
    expect(workspaceFileFromHref("outputs/%E4%B8%89%E5%BA%97_20261204.xlsx?x=1#top")).toEqual({
      path: "outputs/三店_20261204.xlsx",
      name: "三店_20261204.xlsx",
    });
  });

  it("keeps a stray percent sign that is not an escape", () => {
    expect(workspaceFileFromHref("a%zz.csv")).toEqual({ path: "a%zz.csv", name: "a%zz.csv" });
  });

  it("leaves refused spellings for the Backend to refuse", () => {
    expect(workspaceFileFromHref("../a.csv")?.path).toBe("../a.csv");
  });

  it.each(["https://example.com/a", "HTTP://example.com", "//cdn.example.com/a.png", "mailto:a@b.c", "tel:+1", "#section", "", "/"])(
    "does not treat %j as a workspace file",
    (href) => {
      expect(workspaceFileFromHref(href)).toBeNull();
    },
  );
});
