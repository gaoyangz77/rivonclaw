import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";
import {
  affiliateSampleSourceHelp,
  affiliateSampleSourceSelectOptions,
} from "./affiliate-sample-source.js";

const t = ((key: string, options?: { label?: string; text?: string }) =>
  options?.label !== undefined ? `${options.label}: ${options.text}` : key) as unknown as TFunction;

const kindsOffered = (includeSellerUnmanaged: boolean) =>
  affiliateSampleSourceSelectOptions(t, { includeSellerUnmanaged }).map((option) => option.value);

describe("affiliate sample source filter", () => {
  it("offers the service-provider and refundable kinds where those Samples are shown", () => {
    expect(kindsOffered(true)).toEqual([
      "",
      "CAMPAIGN_ALL",
      "CAMPAIGN_CREATOR_LIST",
      "CAMPAIGN_SEARCH",
      "SELLER_TARGET",
      "OTHER_TARGET",
      "OPEN_COLLABORATION",
      "PARTNER",
      "REFUNDABLE",
      "UNKNOWN",
    ]);
  });

  it("leaves both out of the list and its help where those Samples are not shown", () => {
    const offered = kindsOffered(false);
    expect(offered).not.toContain("PARTNER");
    expect(offered).not.toContain("REFUNDABLE");
    expect(offered).toContain("OPEN_COLLABORATION");
    expect(offered).toContain("UNKNOWN");

    const help = affiliateSampleSourceHelp(t, { includeSellerUnmanaged: false });
    expect(help).not.toContain("help.PARTNER");
    expect(help).not.toContain("help.REFUNDABLE");
    expect(help).toContain("help.OPEN_COLLABORATION");
    expect(affiliateSampleSourceHelp(t, { includeSellerUnmanaged: true })).toContain(
      "help.REFUNDABLE",
    );
  });
});
