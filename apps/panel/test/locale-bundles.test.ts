// @vitest-environment node
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { compileLocales } from "../vite-locale-bundles.js";
import { LANGUAGE_RESOURCES } from "../src/i18n/languages.js";
import { SUPPORTED_LANGUAGE_CODES } from "../src/i18n/meta.js";

describe("per-language build chunks", () => {
  it("ship exactly the text the locale parity tests check", async () => {
    const compiled = await compileLocales(resolve(__dirname, ".."), SUPPORTED_LANGUAGE_CODES);
    for (const code of SUPPORTED_LANGUAGE_CODES) {
      expect(JSON.parse(compiled.get(code)!)).toEqual(LANGUAGE_RESOURCES[code].translation);
    }
  }, 60_000);
});
