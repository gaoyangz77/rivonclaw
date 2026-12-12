import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { observable, runInAction } from "mobx";
import { applySnapshot } from "mobx-state-tree";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import { runtimeStatusStore } from "../../../store/runtime-status-store.js";
import {
  AffiliateSampleIgnoreButton,
  AffiliateSampleOriginBadge,
  affiliateSampleSourceLabel,
  AffiliateSampleShopIdentity,
  affiliateSampleStatusLabel,
} from "./AffiliateSampleReview.js";
import { tooltipTextOf } from "../../../../test/tooltip-text.js";

const { mockStore } = vi.hoisted(() => ({
  mockStore: { shops: [] as Array<{ id: string; alias?: string; shopName?: string }> },
}));
vi.mock("../../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => mockStore }));

beforeEach(async () => {
  await i18n.changeLanguage("zh");
  mockStore.shops = observable([{ id: "shop-1", alias: "意大利01", shopName: "Windboss Italia" }]);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  applySnapshot(runtimeStatusStore.appSettings, { privacyMode: false });
});

describe("sample application shop identity", () => {
  it("shows the alias and platform name together and reacts to shop updates", () => {
    render(<AffiliateSampleShopIdentity shopId="shop-1" />);
    expect(screen.getByText("意大利01")).toBeTruthy();
    expect(screen.getByText("Windboss Italia")).toBeTruthy();
    act(() =>
      runInAction(() => {
        mockStore.shops[0].shopName = "Windboss Italy";
      }),
    );
    expect(screen.getByText("Windboss Italy")).toBeTruthy();
  });

  it("preserves privacy masking on the shop name without masking the alias", () => {
    applySnapshot(runtimeStatusStore.appSettings, { privacyMode: true });
    render(<AffiliateSampleShopIdentity shopId="shop-1" />);
    expect(screen.getByText("意大利01").getAttribute("data-tk-private")).toBeNull();
    expect(screen.getByText("Windboss Italia").getAttribute("data-tk-private")).toBe("text");
    expect(tooltipTextOf(screen.getByText("Windboss Italia") as HTMLElement)).toBeNull();
  });

  it("still identifies a shop when its alias is absent or its record has not loaded", () => {
    runInAction(() => {
      mockStore.shops[0].alias = "";
    });
    const view = render(<AffiliateSampleShopIdentity shopId="shop-1" />);
    expect(screen.getByText("Windboss Italia")).toBeTruthy();
    view.rerender(<AffiliateSampleShopIdentity shopId="shop-missing" />);
    expect(screen.getByText("shop-missing")).toBeTruthy();
  });
});

describe("ignore sample application", () => {
  it("explains local ignore on keyboard focus and retains the command handler", () => {
    const onClick = vi.fn();
    render(<AffiliateSampleIgnoreButton onClick={onClick} />);
    const button = screen.getByRole("button", { name: "忽略" });
    fireEvent.focus(button);
    expect(screen.getByRole("tooltip").textContent).toContain("不会直接在 TikTok 上拒绝");
    expect(screen.getByRole("tooltip").textContent).toContain("等待其自然过期");
    expect(button.getAttribute("aria-describedby")).toBeTruthy();
    fireEvent.blur(button);
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(i18n.t("ecommerce.affiliateWorkspace.workbench.sampleStatusIgnored")).toBe("已忽略");
    expect(i18n.t("ecommerce.affiliateWorkspace.workbench.platformReject")).toBe("拒绝");
  });

  it("shows the same explanation on hover", () => {
    vi.useFakeTimers();
    render(<AffiliateSampleIgnoreButton onClick={() => {}} />);
    fireEvent.pointerEnter(screen.getByRole("button", { name: "忽略" }));
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole("tooltip").textContent).toContain("不再继续审查");
  });

  it("localizes the English action and does not dispatch when disabled", async () => {
    await i18n.changeLanguage("en");
    const onClick = vi.fn();
    render(<AffiliateSampleIgnoreButton disabled onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Ignore" }));
    expect(onClick).not.toHaveBeenCalled();
    expect(i18n.t("ecommerce.affiliateWorkspace.workbench.sampleStatusIgnored")).toBe("Ignored");
    expect(i18n.t("ecommerce.affiliateWorkspace.workbench.platformReject")).toBe("Reject");
  });
});

describe("sample application status label", () => {
  const sample = (overrides: Record<string, unknown>) =>
    ({
      sampleWorkStatus: "REQUEST_PENDING_REVIEW",
      platformStatus: "PENDING",
      reviewDisposition: "OPEN",
      ...overrides,
    }) as Parameters<typeof affiliateSampleStatusLabel>[0];

  it("puts a seller ignore first, a platform rejection second, then the work status", () => {
    expect(affiliateSampleStatusLabel(sample({}), i18n.t)).toBe("待审核");
    expect(
      affiliateSampleStatusLabel(
        sample({ sampleWorkStatus: "CANCELLED", platformStatus: "REJECT_CANCELLED" }),
        i18n.t,
      ),
    ).toBe("已拒绝");
    expect(
      affiliateSampleStatusLabel(
        sample({ platformStatus: "REJECT_CANCELLED", reviewDisposition: "SOFT_REJECTED" }),
        i18n.t,
      ),
    ).toBe("已忽略");
  });

  it("reads a pending partner review as plain 审核中 because the badge carries the partner", () => {
    expect(
      affiliateSampleStatusLabel(
        sample({ sampleWorkStatus: "REQUEST_PENDING_PARTNER_REVIEW" }),
        i18n.t,
      ),
    ).toBe("审核中");
  });

  it("humanizes a work status that has no label", () => {
    expect(affiliateSampleStatusLabel(sample({ sampleWorkStatus: "SOME_NEW_STATE" }), i18n.t)).toBe(
      "Some New State",
    );
  });
});

describe("partner-managed sample application", () => {
  it("marks the application with a service provider badge that names the partner on hover", async () => {
    const view = render(
      <AffiliateSampleOriginBadge sampleApplication={{ partnerName: "VIPStreamers GS" }} />,
    );
    const badge = screen.getByText("服务商");
    expect(tooltipTextOf(badge as HTMLElement)).toBe("由 VIPStreamers GS 管理");
    view.unmount();
    await i18n.changeLanguage("en");
    render(<AffiliateSampleOriginBadge sampleApplication={{ partnerName: " VIPStreamers GS " }} />);
    expect(tooltipTextOf(screen.getByText("Partner") as HTMLElement)).toBe(
      "Managed by VIPStreamers GS",
    );
  });

  it("renders nothing for an ordinary seller-reviewed sample", () => {
    for (const partnerName of [null, "  ", undefined]) {
      const view = render(<AffiliateSampleOriginBadge sampleApplication={{ partnerName }} />);
      expect(view.container.firstChild).toBeNull();
      view.unmount();
    }
    const free = render(
      <AffiliateSampleOriginBadge
        sampleApplication={{ sampleType: GQL.AffiliateSampleApplicationType.FreeSample }}
      />,
    );
    expect(free.container.firstChild).toBeNull();
  });
});

describe("target collaboration source", () => {
  const campaignSource = {
    affiliateCollaborationId: "c1",
    type: GQL.AffiliateCollaborationType.Target,
    platformCollaborationId: "7709030149057251124",
    name: "Nov invite",
    campaignId: "camp-1",
    campaignName: "Black Friday",
  };

  it("marks a Campaign invitation and names the Campaign on hover", () => {
    render(
      <AffiliateSampleOriginBadge sampleApplication={{ sourceCollaboration: campaignSource }} />,
    );
    const badge = screen.getByText("定邀计划");
    expect(tooltipTextOf(badge as HTMLElement)).toBe("定邀计划「Black Friday」");
  });

  it("marks the seller's own target invitation and names the collaboration", () => {
    const source = { ...campaignSource, campaignId: null, campaignName: null };
    render(<AffiliateSampleOriginBadge sampleApplication={{ sourceCollaboration: source }} />);
    expect(tooltipTextOf(screen.getByText("定向合作") as HTMLElement)).toBe(
      "定向合作「Nov invite」",
    );
  });

  it("falls back to ids and shows nothing without a link", () => {
    const t = i18n.getFixedT("zh");
    expect(affiliateSampleSourceLabel({ ...campaignSource, campaignName: " " }, t)).toBe(
      "定邀计划「camp-1」",
    );
    expect(
      affiliateSampleSourceLabel(
        { ...campaignSource, campaignId: null, campaignName: null, name: null },
        t,
      ),
    ).toBe("定向合作「7709030149057251124」");
    expect(affiliateSampleSourceLabel(null, t)).toBeNull();
    const view = render(
      <AffiliateSampleOriginBadge sampleApplication={{ sourceCollaboration: null }} />,
    );
    expect(view.container.firstChild).toBeNull();
  });

  it("keeps the partner marker first", () => {
    render(
      <AffiliateSampleOriginBadge
        sampleApplication={{ partnerName: "BXMedia", sourceCollaboration: campaignSource }}
      />,
    );
    expect(screen.getByText("服务商")).toBeTruthy();
    expect(screen.queryByText("定邀计划")).toBeNull();
  });
});

describe("refundable sample application", () => {
  it("marks a buy-and-refund sample and says where TikTok lists it", () => {
    render(
      <AffiliateSampleOriginBadge
        sampleApplication={{ sampleType: GQL.AffiliateSampleApplicationType.RefundableSample }}
      />,
    );
    const badge = screen.getByText("买返样品");
    expect(tooltipTextOf(badge as HTMLElement)).toContain("买返样品");
  });

  it("shows the partner when a partner-managed record is also marked refundable", () => {
    render(
      <AffiliateSampleOriginBadge
        sampleApplication={{
          partnerName: "VIPStreamers GS",
          sampleType: GQL.AffiliateSampleApplicationType.RefundableSample,
        }}
      />,
    );
    expect(screen.getByText("服务商")).toBeTruthy();
    expect(screen.queryByText("买返样品")).toBeNull();
  });
});
