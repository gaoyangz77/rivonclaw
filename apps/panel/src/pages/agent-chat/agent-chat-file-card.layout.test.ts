// @vitest-environment node

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./AgentChatPage.css", import.meta.url), "utf8");

function ruleBody(selector: string): string {
  const start = css.indexOf(`\n${selector} {`);
  expect(start, `${selector} rule exists`).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf("}", start));
}

/** jsdom has no layout, so the contract is asserted on the declarations that produce it. */
describe("file row width contract", () => {
  it("lets the rows size to their content instead of stretching across the conversation", () => {
    expect(ruleBody(".agent-chat-files")).toMatch(/align-items:\s*flex-start/);
    expect(ruleBody(".agent-chat-file")).toMatch(/max-width:\s*min\(100%,\s*\d+px\)/);
    expect(ruleBody(".agent-chat-file-name")).toMatch(/flex:\s*0 1 auto/);
    expect(ruleBody(".agent-chat-file-name")).toMatch(/max-width:\s*100%/);
  });
});
