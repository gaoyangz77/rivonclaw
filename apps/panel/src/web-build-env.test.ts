import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** `vite build --mode web` reads `.env.web`; `pnpm build` (Desktop) does not. */
function envFile(name: string): Map<string, string> {
  const text = readFileSync(join(__dirname, "..", name), "utf8");
  return new Map(
    text
      .split("\n")
      .filter((line) => /^[A-Z_]+=/.test(line))
      .map((line) => {
        const [key, ...rest] = line.split("=");
        return [key!, rest.join("=")] as const;
      }),
  );
}

describe("web build environment (ADR-140)", () => {
  it("turns the open-pages tab strip off for the web build, through the switch App already reads", () => {
    const web = envFile(".env.web");
    expect(web.get("VITE_PANEL_HOST")).toBe("web");
    expect(web.get("VITE_WORKSPACE_TABS")).toBe("0");
  });
});
