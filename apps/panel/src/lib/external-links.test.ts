import { afterEach, describe, expect, it } from "vitest";
import { resetFirstPartyDomainRouteForTests, setFirstPartyDomainRoute } from "@rivonclaw/core";
import { EXTERNAL_LINKS, agentInviteLink } from "./external-links.js";

describe("EXTERNAL_LINKS", () => {
  afterEach(() => {
    resetFirstPartyDomainRouteForTests();
  });

  it("uses global website URLs by default", () => {
    expect(EXTERNAL_LINKS.homepage).toBe("https://www.tkcopilot.com/");
    expect(EXTERNAL_LINKS.termsOfService).toBe("https://www.tkcopilot.com/terms/");
    expect(EXTERNAL_LINKS.privacyPolicy).toBe("https://www.tkcopilot.com/privacy");
  });

  it("uses CN relay website URLs when the first-party route is cn-relay", () => {
    setFirstPartyDomainRoute("cn-relay");

    expect(EXTERNAL_LINKS.homepage).toBe("https://www.tkjiang.cn/");
    expect(EXTERNAL_LINKS.termsOfService).toBe("https://www.tkjiang.cn/terms/");
    expect(EXTERNAL_LINKS.privacyPolicy).toBe("https://www.tkjiang.cn/privacy");
  });

  it("sends every region to the same web app address", () => {
    expect(EXTERNAL_LINKS.webApp).toBe("https://app.tkcopilot.com/");
    setFirstPartyDomainRoute("cn-relay");
    expect(EXTERNAL_LINKS.webApp).toBe("https://app.tkcopilot.com/");
  });

  it("resolves Chinese and English user manual URLs for each domain route", () => {
    expect(EXTERNAL_LINKS.manual("zh")).toBe("https://www.tkcopilot.com/manual/zh/");
    expect(EXTERNAL_LINKS.manual("zh-CN")).toBe("https://www.tkcopilot.com/manual/zh/");
    expect(EXTERNAL_LINKS.manual("en")).toBe("https://www.tkcopilot.com/manual/en/");
    expect(EXTERNAL_LINKS.manual("de")).toBe("https://www.tkcopilot.com/manual/en/");

    setFirstPartyDomainRoute("cn-relay");
    expect(EXTERNAL_LINKS.manual("zh")).toBe("https://www.tkjiang.cn/manual/zh/");
    expect(EXTERNAL_LINKS.manual("en")).toBe("https://www.tkjiang.cn/manual/en/");
  });
});

describe("agentInviteLink", () => {
  it("always points at the global website, even on the cn-relay route", () => {
    setFirstPartyDomainRoute("cn-relay");
    expect(agentInviteLink("ABC123", "website")).toBe("https://www.tkcopilot.com/?invite=ABC123");
    resetFirstPartyDomainRouteForTests();
  });

  it("points the app link at the browser app, which captures the code before sign-in", () => {
    setFirstPartyDomainRoute("cn-relay");
    expect(agentInviteLink("ABC123", "app")).toBe("https://app.tkcopilot.com/?invite=ABC123");
    resetFirstPartyDomainRouteForTests();
  });
});
