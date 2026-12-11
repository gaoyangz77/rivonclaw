// @vitest-environment node

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TK_QR_COLORS } from "./qr-colors.js";

const tokens = readFileSync(new URL("./styles/tokens.css", import.meta.url), "utf8");

function token(name: string): string {
  const match = tokens.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`));
  if (!match) throw new Error(`token ${name} not found in tokens.css`);
  return match[1]!.toLowerCase();
}

describe("TK_QR_COLORS", () => {
  it("mirrors the --tk-v1-qr-* tokens (opaque RGBA)", () => {
    expect(TK_QR_COLORS.dark.toLowerCase()).toBe(`${token("--tk-v1-qr-dark")}ff`);
    expect(TK_QR_COLORS.light.toLowerCase()).toBe(`${token("--tk-v1-qr-light")}ff`);
  });
});
