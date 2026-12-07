import { describe, expect, it } from "vitest";
import { DEMO_STORE_FIXTURE } from "./onboarding-state.js";
import type { ShopDiagnosticSnapshot } from "../hooks/useShopDiagnosticSnapshot.js";
import {
  buildInquiryPreview,
  buildSampleReviewPreview,
  buildSampleReviewQueue,
} from "./onboarding-preview-generator.js";

function makeSnapshot(overrides: Partial<ShopDiagnosticSnapshot> = {}): ShopDiagnosticSnapshot {
  return {
    shopId: "shop-us-1",
    shopName: "Brightloom US",
    region: "US",
    syncedProductCount: 2,
    products: [
      {
        productId: "p1",
        title: "Collagen Glow Serum 30ml",
        coverImage: null,
        priceMin: "29.90",
        priceMax: "29.90",
      },
    ],
    unreadInquiryCount: 4,
    escalatedInquiryCount: 1,
    pendingSampleCount: 2,
    expiringSoonSampleCount: 1,
    sampleApplications: [
      {
        id: "s1",
        creatorName: "Maya Lin",
        creatorUsername: "@mayaglowdaily",
        creatorAvatarUrl: null,
        productTitle: "Collagen Glow Serum 30ml",
        followerCount: 48200,
        avgVideoViews: 19400,
        gmv30dUsd: 6840,
        fulfillmentRatePercent: 94,
      },
    ],
    pendingAfterSaleCount: 1,
    urgentAfterSaleCount: 0,
    badReviewTotalCount: 0,
    partialErrors: [],
    ...overrides,
  };
}

describe("onboarding-preview-generator", () => {
  it("grounds buyer inquiry previews in the shop's real synced product and market language", () => {
    const usPreview = buildInquiryPreview(makeSnapshot(), false, 0);
    expect(usPreview.source).toBe("live_product");
    expect(usPreview.languageLabel).toBe("English");
    expect(usPreview.tone).toBe("friendly");
    expect(usPreview.buyerMessage).toContain("Collagen Glow Serum 30ml");
    expect(usPreview.replyDraft).toContain("$29.90");

    const thPreview = buildInquiryPreview(makeSnapshot({ region: "TH" }), false, 0);
    expect(thPreview.languageLabel).toBe("ไทย");
    expect(thPreview.replyChineseMeaning).toContain("Collagen Glow Serum 30ml");

    const altPreview = buildInquiryPreview(makeSnapshot(), false, 1);
    expect(altPreview.buyerMessage).not.toBe(usPreview.buyerMessage);
  });

  it("adapts inquiry reply drafts across friendly, concise, and conversion tones", () => {
    const snapshot = makeSnapshot();
    const friendly = buildInquiryPreview(snapshot, false, 0, "friendly");
    const concise = buildInquiryPreview(snapshot, false, 0, "concise");
    const conversion = buildInquiryPreview(snapshot, false, 0, "conversion");

    expect(friendly.tone).toBe("friendly");
    expect(concise.tone).toBe("concise");
    expect(conversion.tone).toBe("conversion");
    expect(concise.replyDraft).not.toBe(friendly.replyDraft);
    expect(conversion.replyDraft).not.toBe(friendly.replyDraft);
    expect(conversion.replyDraft).not.toBe(concise.replyDraft);
    expect(concise.replyDraft).toContain("Collagen Glow Serum 30ml");
    expect(conversion.replyDraft).toContain("$29.90");
  });

  it("recommends approve for high-fulfillment creators and review for weak signals", () => {
    const strong = buildSampleReviewPreview(makeSnapshot());
    expect(strong?.verdict).toBe("approve");
    expect(strong?.formattedGmv).toBe("$6,840");
    expect(strong?.formattedViews).toBe("19.4k");

    const weak = buildSampleReviewPreview(
      makeSnapshot({
        sampleApplications: [
          {
            id: "s2",
            creatorName: "Tyler Brooks",
            creatorUsername: "@freehaulclub",
            creatorAvatarUrl: null,
            productTitle: DEMO_STORE_FIXTURE.products[0]!.title,
            followerCount: 12000,
            avgVideoViews: 620,
            gmv30dUsd: 45,
            fulfillmentRatePercent: 18,
          },
        ],
      }),
    );
    expect(weak?.verdict).toBe("review");
    expect(weak?.reasonKey).toBe("previewSampleReasonReview");
  });

  it("returns null sample preview when there are no pending samples", () => {
    expect(buildSampleReviewPreview(makeSnapshot({ sampleApplications: [] }))).toBeNull();
  });

  it("builds a 3-creator demo triage queue with approve and review contrast", () => {
    const demoQueue = buildSampleReviewQueue(
      makeSnapshot({
        sampleApplications: DEMO_STORE_FIXTURE.sampleApplications.map((sample) => ({
          id: sample.id,
          creatorName: sample.creatorName,
          creatorUsername: sample.creatorUsername,
          creatorAvatarUrl: null,
          productTitle: sample.productTitle,
          followerCount: sample.followerCount,
          avgVideoViews: sample.avgVideoViews,
          gmv30dUsd: sample.gmv30dUsd,
          fulfillmentRatePercent: sample.fulfillmentRatePercent,
        })),
      }),
      true,
    );

    expect(demoQueue).toHaveLength(3);
    expect(new Set(demoQueue.map((item) => item.sample.id)).size).toBe(3);
    expect(demoQueue[0]!.verdict).toBe("approve");
    expect(demoQueue[1]!.verdict).toBe("approve");
    expect(demoQueue[2]!.verdict).toBe("review");
  });

  it("supplements sparse demo snapshots to 3 distinct creators without leaking fakes into live shops", () => {
    const sparseDemo = buildSampleReviewQueue(makeSnapshot(), true);
    expect(sparseDemo).toHaveLength(3);
    expect(sparseDemo[0]!.sample.creatorUsername).toBe("@mayaglowdaily");
    expect(new Set(sparseDemo.map((item) => item.sample.creatorUsername)).size).toBe(3);

    const liveOne = buildSampleReviewQueue(makeSnapshot(), false);
    expect(liveOne).toHaveLength(1);

    const liveEmpty = buildSampleReviewQueue(makeSnapshot({ sampleApplications: [] }), false);
    expect(liveEmpty).toHaveLength(0);
  });
});
