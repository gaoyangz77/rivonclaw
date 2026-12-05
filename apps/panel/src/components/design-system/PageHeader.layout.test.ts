// @vitest-environment node

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const layoutCss = readFileSync(new URL("./styles/layout.css", import.meta.url), "utf8");

function ruleBody(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`);
  expect(start, `${selector} rule exists`).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf("}", start));
}

/**
 * jsdom has no layout, so the wrapping contract is asserted on the declarations that produce it:
 * a header with many actions must wrap them below the title instead of narrowing the title.
 */
describe("TkPageHeader wrapping contract", () => {
  it("lets the header wrap and gives the copy a minimum width before actions take space", () => {
    expect(ruleBody(layoutCss, ".tk-v1-page > header.tk-v1-page-header")).toMatch(
      /flex-wrap:\s*wrap/,
    );
    const copy = ruleBody(layoutCss, ".tk-v1-page-header-copy");
    // The minimum is an inline size, so a header stacked as a column never turns it into a height.
    expect(copy).toMatch(/flex:\s*1 1 0;/);
    expect(copy).toMatch(/min-inline-size:\s*min\(100%, var\(--tk-v1-page-header-copy-min\)\)/);
  });

  it("lets the actions shrink, wrap and stay trailing-aligned", () => {
    const actions = ruleBody(layoutCss, ".tk-v1-page-actions");
    expect(actions).toMatch(/flex:\s*0 1 auto/);
    expect(actions).toMatch(/flex-wrap:\s*wrap/);
    expect(actions).toMatch(/margin-left:\s*auto/);
  });
});
