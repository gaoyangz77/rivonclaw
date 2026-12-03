import { describe, expect, it } from "vitest";
import { DESKTOP_VERSION_HEADER } from "@rivonclaw/core";
import {
  DESKTOP_CLOSEOUT_BUILD,
  DESKTOP_RUNS_BUSINESS_SERVICES,
  desktopVersionHeaders,
} from "../service-policy.js";

describe("closeout build switch", () => {
  it("ships off: a normal runtime that runs business services", () => {
    expect(DESKTOP_CLOSEOUT_BUILD).toBe(false);
    expect(DESKTOP_RUNS_BUSINESS_SERVICES).toBe(true);
  });

  it("derives business services from the switch", () => {
    expect(DESKTOP_RUNS_BUSINESS_SERVICES).toBe(!DESKTOP_CLOSEOUT_BUILD);
  });

  it("announces the Desktop version on a closeout build only", () => {
    expect(desktopVersionHeaders("1.2.3", true)).toEqual({ [DESKTOP_VERSION_HEADER]: "1.2.3" });
    expect(desktopVersionHeaders("1.2.3", false)).toEqual({});
  });

  it("defaults to the build switch", () => {
    expect(desktopVersionHeaders("1.2.3")).toEqual(DESKTOP_CLOSEOUT_BUILD ? { [DESKTOP_VERSION_HEADER]: "1.2.3" } : {});
  });
});
