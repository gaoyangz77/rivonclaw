import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../../i18n/index.js";
import { MarkdownMessage } from "./MarkdownMessage.js";

afterEach(cleanup);

describe("MarkdownMessage links", () => {
  it("opens every link in a new tab and navigates normally when no handler is given", () => {
    render(<MarkdownMessage text="[a](outputs/a.csv)" />);
    const link = screen.getByRole("link", { name: "a" });
    expect(link.getAttribute("href")).toBe("outputs/a.csv");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(fireEvent.click(link)).toBe(true);
  });

  it("hands the href and the event to the handler, which may cancel the navigation", () => {
    const onLinkClick = vi.fn((_href: string, event: { preventDefault(): void }) => event.preventDefault());
    render(<MarkdownMessage text="[a](outputs/a.csv)" onLinkClick={onLinkClick} />);
    const link = screen.getByRole("link", { name: "a" });
    expect(fireEvent.click(link)).toBe(false);
    expect(onLinkClick).toHaveBeenCalledWith("outputs/a.csv", expect.anything());
    expect(link.getAttribute("target")).toBe("_blank");
  });

  it("keeps the rendered links mounted when only the handler changes", () => {
    const { rerender } = render(<MarkdownMessage text="[a](x.csv)" onLinkClick={() => {}} />);
    const link = screen.getByRole("link", { name: "a" });
    rerender(<MarkdownMessage text="[a](x.csv)" onLinkClick={() => {}} />);
    expect(screen.getByRole("link", { name: "a" })).toBe(link);
  });
});

describe("MarkdownMessage emphasis next to Chinese punctuation", () => {
  it("bolds text that starts or ends with Chinese punctuation beside a Han character", () => {
    const { container } = render(
      <MarkdownMessage text={"建立**“每项宣传—对应证据”**清单，**重点（必看）**说明"} />,
    );
    const bold = Array.from(container.querySelectorAll("strong")).map((el) => el.textContent);
    expect(bold).toEqual(["“每项宣传—对应证据”", "重点（必看）"]);
    expect(container.textContent).not.toContain("**");
  });
});

describe("MarkdownMessage code blocks", () => {
  it("renders a fenced block with a copy button that copies the code", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.assign(navigator, { clipboard: { writeText } });
    const { container } = render(<MarkdownMessage text={"```\nconst a = 1;\n```"} />);
    expect(container.querySelector("pre.tk-v1-code-block code")?.textContent).toContain("const a = 1;");
    fireEvent.click(container.querySelector(".tk-v1-code-block-copy")!);
    expect(writeText).toHaveBeenCalledWith("const a = 1;\n");
  });
});
