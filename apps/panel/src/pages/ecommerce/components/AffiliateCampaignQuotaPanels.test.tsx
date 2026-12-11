// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import { AffiliateCampaignOutreachQuotaCard } from "./AffiliateCampaignOutreachQuotaCard.js";
import {
  AffiliateCampaignStallDiagnosis,
  type StallDiagnosisData,
} from "./AffiliateCampaignStallDiagnosis.js";

const Code = GQL.AffiliateCampaignStallCheckCode;
const Status = GQL.AffiliateCampaignStallCheckStatus;
const NOW = new Date("2026-12-11T10:05:00Z").getTime();
// Sunday 19:00 UTC: Sunday 11:00 in Los Angeles.
const RESET = "2026-12-13T19:00:00.000Z";

const group = (
  levels: number[],
  limit: number | null,
  used: number,
  targetedByCampaign = false,
): GQL.AffiliateOutreachQuotaGroup => ({
  levels,
  periodLimit: limit,
  periodUsed: used,
  bonusLimit: 0,
  bonusUsed: 0,
  limit,
  used,
  remaining: limit === null ? null : Math.max(0, limit - used),
  targetedByCampaign,
});

const WEEKLY: GQL.AffiliateOutreachQuota = {
  kind: GQL.AffiliateOutreachQuotaKind.Weekly,
  gmvTier: 5,
  periodEnd: RESET,
  groups: [
    group([0, 1], null, 1951),
    group([2], 500, 254),
    group([3], 200, 200, true),
    group([4, 5, 6, 7], 100, 100, true),
  ],
  nextTier: {
    gmvTier: 6,
    gmvFloor: { amount: 12500, currency: "USD" },
    groups: [
      { levels: [2], limit: 2500 },
      { levels: [3], limit: 750 },
    ],
  },
  fetchedAt: "2026-12-11T10:03:00.000Z",
};

const WEEKLY_FULL_CHECKS: GQL.AffiliateCampaignStallCheck[] = [
  {
    code: Code.WeeklyQuotaGroupsFull,
    status: Status.Problem,
    evidence: { levels: [3, 4, 5, 6, 7], remaining: 0, resumeAt: RESET },
    fix: {
      kind: GQL.AffiliateCampaignStallFixKind.UseLevelGroupWithRoom,
      levels: [2],
      remaining: 246,
    },
  },
  { code: Code.ShopDailyLimitReached, status: Status.Ok, evidence: { remaining: 312 }, fix: null },
  { code: Code.TargetCollaborationCreateLimited, status: Status.Ok, evidence: {}, fix: null },
  {
    code: Code.SharedWithOtherCampaigns,
    status: Status.Info,
    evidence: { otherCampaignCount: 2 },
    fix: null,
  },
];

const data = (checks: GQL.AffiliateCampaignStallCheck[]): StallDiagnosisData => ({
  timeZone: "America/Los_Angeles",
  checks,
  quota: WEEKLY,
});

function renderDiagnosis(
  overrides: Partial<Parameters<typeof AffiliateCampaignStallDiagnosis>[0]> = {},
) {
  const onEdit = vi.fn();
  render(
    <AffiliateCampaignStallDiagnosis
      data={data(WEEKLY_FULL_CHECKS)}
      loading={false}
      failed={false}
      nowMs={NOW}
      canEdit
      lowYieldNoticeShown={false}
      onEdit={onEdit}
      {...overrides}
    />,
  );
  return onEdit;
}

describe("AffiliateCampaignOutreachQuotaCard", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("zh");
  });
  afterEach(cleanup);

  it("shows every level group with its bar, what is left and where this campaign looks", () => {
    render(<AffiliateCampaignOutreachQuotaCard quota={WEEKLY} timeZone="America/Los_Angeles" />);
    const card = screen.getByTestId("campaign-outreach-quota-card");
    expect(card.textContent).toContain("本周 TikTok 邀约额度");
    expect(card.textContent).toContain(
      "整家店共用，包括在 TikTok 后台和其他工具发出的邀约。周日 11:00（",
    );
    expect(card.textContent).toContain("GMV 档位 5");
    const groups = screen.getAllByTestId("campaign-quota-group");
    expect(groups).toHaveLength(4);
    expect(groups[0].textContent).toContain("Lv.0–Lv.1");
    expect(groups[0].textContent).toContain("已用 1,951 · 不限");
    expect(groups[0].textContent).toContain("这一组不限量");
    expect(groups[1].textContent).toContain("已用 254 / 500");
    expect(groups[1].textContent).toContain("还剩 246");
    expect(groups[2].textContent).toContain("已用完，周日恢复");
    expect(groups[2].textContent).toContain("本计划在找");
    expect(groups[1].textContent).not.toContain("本计划在找");
    expect(groups[3].textContent).toContain("Lv.4–Lv.7");
    expect(card.textContent).toContain("可升到档位 6：Lv.2 每周 2,500，Lv.3 每周 750。");
  });

  it("shows a one-off allowance as one bar that does not reset weekly", () => {
    render(
      <AffiliateCampaignOutreachQuotaCard
        quota={{
          kind: GQL.AffiliateOutreachQuotaKind.OneOffAllowance,
          groups: [],
          totalLimit: 1000,
          totalUsed: 400,
        }}
        timeZone="America/Los_Angeles"
      />,
    );
    const card = screen.getByTestId("campaign-outreach-quota-card");
    expect(card.textContent).toContain("TikTok 给这家店的邀约额度");
    expect(card.textContent).toContain("不按周重置");
    expect(card.textContent).toContain("已用 400 / 1,000");
  });

  it.each([GQL.AffiliateOutreachQuotaKind.None, GQL.AffiliateOutreachQuotaKind.Unavailable])(
    "shows no card for a shop with quota kind %s",
    (kind) => {
      const { container } = render(
        <AffiliateCampaignOutreachQuotaCard
          quota={{ kind, groups: [] }}
          timeZone="America/Los_Angeles"
        />,
      );
      expect(container.textContent).toBe("");
    },
  );
});

describe("AffiliateCampaignStallDiagnosis", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("zh");
  });
  afterEach(cleanup);

  it("leads with the first problem, its fix and the edit button, then one line per other check", () => {
    const onEdit = renderDiagnosis();
    const panel = screen.getByTestId("campaign-stall-diagnosis");
    expect(panel.textContent).toContain("为什么今天没发够");
    expect(panel.textContent).toContain("按影响从大到小排列，2分钟前检查");

    const lead = screen.getByTestId("campaign-stall-lead");
    expect(lead.textContent).toContain("TikTok 本周给 Lv.3和Lv.4–Lv.7 达人的邀约额度已用完");
    expect(lead.textContent).toContain(
      "想现在继续发：在搜索方向说明里把达人等级放宽到 Lv.2，本周 Lv.2 还剩 246 位。",
    );

    const rows = screen.getAllByTestId("campaign-stall-row");
    expect(rows.map((row) => row.textContent)).toEqual([
      expect.stringContaining("每日自动联系达人上限：今天还可自动联系 312 位"),
      expect.stringContaining("创建定向合作：TikTok 今天没有拒绝"),
      expect.stringContaining("这家店另外 2 个计划也在用同一份每日自动联系达人上限和每周额度"),
    ]);
    expect(within(rows[0]).getByText("正常")).toBeTruthy();
    expect(within(rows[2]).getByText("提示")).toBeTruthy();

    fireEvent.click(within(lead).getByRole("button", { name: "修改搜索方向说明" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("titles the panel by today's sending when nothing holds the campaign back", () => {
    renderDiagnosis({ data: data(WEEKLY_FULL_CHECKS.slice(1, 3)) });
    expect(screen.getByTestId("campaign-stall-diagnosis").textContent).toContain("今天的发送情况");
    expect(screen.queryByTestId("campaign-stall-lead")).toBeNull();
  });

  it("tells the fix but offers no edit button to someone who cannot edit the campaign", () => {
    renderDiagnosis({ canEdit: false });
    expect(screen.getByTestId("campaign-stall-lead").textContent).toContain("想现在继续发");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("does not repeat the low-yield notice's buttons", () => {
    const lowYield: GQL.AffiliateCampaignStallCheck = {
      code: Code.SearchLowYield,
      status: Status.Problem,
      evidence: { scanned: 3210, matched: 7 },
      fix: { kind: GQL.AffiliateCampaignStallFixKind.TurnOffVerticalOnly },
    };
    renderDiagnosis({ data: data([lowYield]), lowYieldNoticeShown: true });
    const lead = screen.getByTestId("campaign-stall-lead");
    expect(lead.textContent).toContain("最近几轮找到的符合条件达人很少");
    expect(lead.textContent).toContain("关掉「只找垂类达人」");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("offers the edit button on a low-yield fix when no notice carries it", () => {
    renderDiagnosis({
      data: data([
        {
          code: Code.SearchLowYield,
          status: Status.Problem,
          evidence: {},
          fix: { kind: GQL.AffiliateCampaignStallFixKind.TurnOffVerticalOnly },
        },
      ]),
    });
    expect(screen.getByRole("button", { name: "修改计划" })).toBeTruthy();
  });

  it("shows the Provider's retry reasons as they came", () => {
    renderDiagnosis({
      data: data([
        {
          code: Code.DeliveryRetrying,
          status: Status.Problem,
          evidence: {
            waitingCount: 107,
            errorCodes: ["TikTok API error 50001703: sensitive words"],
          },
          fix: null,
        },
      ]),
    });
    const lead = screen.getByTestId("campaign-stall-lead");
    expect(lead.textContent).toContain("定向邀请发送失败，正在自动重试");
    expect(lead.textContent).toContain("107 位已安排的达人最近一次发送失败");
    expect(lead.textContent).toContain("平台返回的原因");
    expect(lead.textContent).toContain("TikTok API error 50001703: sensitive words");
  });

  it("says the check is unavailable in one line when the read failed, and renders nothing before", () => {
    renderDiagnosis({ data: null, failed: true });
    expect(screen.getByTestId("campaign-stall-diagnosis").textContent).toContain(
      "暂时查不到原因，页面其他内容不受影响。",
    );
    cleanup();
    const { container } = render(
      <AffiliateCampaignStallDiagnosis
        data={null}
        loading={false}
        failed={false}
        nowMs={NOW}
        canEdit
        lowYieldNoticeShown={false}
        onEdit={vi.fn()}
      />,
    );
    expect(container.textContent).toBe("");
  });
});
