// @vitest-environment node

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pageCss = readFileSync(new URL("./AgentChatPage.css", import.meta.url), "utf8");
const fileRowCss = readFileSync(
  new URL("../../components/design-system/styles/conversation.css", import.meta.url),
  "utf8",
);

function ruleBody(css: string, selector: string): string {
  const start = css.indexOf(`\n${selector} {`);
  expect(start, `${selector} rule exists`).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf("}", start));
}

/** jsdom has no layout, so the contract is asserted on the declarations that produce it. */
describe("file row width contract", () => {
  it("lets the rows size to their content instead of stretching across the conversation", () => {
    expect(ruleBody(pageCss, ".agent-chat-files")).toMatch(/align-items:\s*flex-start/);
    expect(ruleBody(fileRowCss, ".tk-v1-file-row-card")).toMatch(
      /max-width:\s*min\(100%,\s*\d+px\)/,
    );
    expect(ruleBody(fileRowCss, ".tk-v1-file-row-name")).toMatch(/flex:\s*0 1 auto/);
    expect(ruleBody(fileRowCss, ".tk-v1-file-row-name")).toMatch(/max-width:\s*100%/);
  });
});
