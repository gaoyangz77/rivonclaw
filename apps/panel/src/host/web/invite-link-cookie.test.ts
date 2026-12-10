import { describe, expect, it } from "vitest";
import { captureInviteCode } from "./invite-link-cookie.js";

function capture(hostname: string, search: string, protocol = "https:") {
  const doc = { cookie: "" };
  captureInviteCode({ location: { hostname, protocol, search }, document: doc });
  return doc.cookie;
}

describe("captureInviteCode", () => {
  it("writes a shared-domain cookie on tkcopilot.com hosts", () => {
    const expected =
      "tkc_invite=ABC123; Domain=.tkcopilot.com; Path=/; Max-Age=2592000; SameSite=Lax; Secure";
    expect(capture("app.tkcopilot.com", "?invite=ABC123")).toBe(expected);
    expect(capture("tkcopilot.com", "?invite=ABC123")).toBe(expected);
  });

  it("trims and upper-cases the code", () => {
    expect(capture("app.tkcopilot.com", "?invite=%20abc12z%20")).toContain("tkc_invite=ABC12Z;");
  });

  it("writes a host-only cookie outside tkcopilot.com, without Secure on http", () => {
    expect(capture("localhost", "?invite=ABC123", "http:")).toBe(
      "tkc_invite=ABC123; Path=/; Max-Age=2592000; SameSite=Lax",
    );
    expect(capture("eviltkcopilot.com", "?invite=ABC123")).not.toContain("Domain=");
  });

  it.each(["", "?x=1", "?invite=", "?invite=ABC12", "?invite=ABC1234", "?invite=AB-123"])(
    "ignores %s",
    (search) => {
      expect(capture("app.tkcopilot.com", search)).toBe("");
    },
  );
});
