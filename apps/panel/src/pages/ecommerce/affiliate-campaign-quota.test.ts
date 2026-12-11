import { GQL } from "@rivonclaw/core";
import { beforeAll, describe, expect, it } from "vitest";
import i18n from "../../i18n/index.js";
import {
  describeQuotaGroup,
  describeQuotaNextTier,
  describeStallChecks,
  formatQuotaMoment,
  hasStallProblem,
  quotaCheckedAgo,
  quotaLevelGroupsLabel,
  quotaLevelsLabel,
  stallDiagnosisSubtitle,
  weeklyQuotaHoldsBack,
} from "./affiliate-campaign-quota.js";

const { Problem, Likely, Ok, Info } = GQL.AffiliateCampaignStallCheckStatus;
const Code = GQL.AffiliateCampaignStallCheckCode;

const GROUPS = [[0, 1], [2], [3], [4, 5, 6, 7]].map((levels) => ({ levels }));
const NO_EVIDENCE: GQL.AffiliateCampaignStallEvidence = {};
// Sunday 19:00 UTC is Sunday 11:00 in Los Angeles and Monday 02:00 in Bangkok.
const RESET = "2026-12-13T19:00:00.000Z";

const check = (
  code: GQL.AffiliateCampaignStallCheckCode,
  status: GQL.AffiliateCampaignStallCheckStatus,
  evidence: GQL.AffiliateCampaignStallEvidence = NO_EVIDENCE,
  fix: GQL.AffiliateCampaignStallFix | null = null,
): GQL.AffiliateCampaignStallCheck => ({ code, status, evidence, fix });

const ctx = (
  locale: string,
  quota: { kind: GQL.AffiliateOutreachQuotaKind; groups: typeof GROUPS } = {
    kind: GQL.AffiliateOutreachQuotaKind.Weekly,
    groups: GROUPS,
  },
) => ({ t: i18n.t.bind(i18n), locale, timeZone: "America/Los_Angeles", quota }) as const;

describe("quota level labels", () => {
  it("writes a group as one level or a run of levels", () => {
    expect(quotaLevelsLabel([0, 1])).toBe("Lv.0–Lv.1");
    expect(quotaLevelsLabel([2])).toBe("Lv.2");
    expect(quotaLevelsLabel([7, 4, 5, 6])).toBe("Lv.4–Lv.7");
    expect(quotaLevelsLabel([1, 3])).toBe("Lv.1, Lv.3");
  });

  it("names the quota groups a check is about, joined in the seller's language", () => {
    expect(quotaLevelGroupsLabel([3, 4, 5, 6, 7], GROUPS, "zh")).toBe("Lv.3和Lv.4–Lv.7");
    expect(quotaLevelGroupsLabel([3, 4, 5, 6, 7], GROUPS, "en")).toBe("Lv.3 and Lv.4–Lv.7");
  });

  it("falls back to runs of levels when no group matches", () => {
    expect(quotaLevelGroupsLabel([3, 4, 5], [], "en")).toBe("Lv.3–Lv.5");
    expect(quotaLevelGroupsLabel([3, 4, 5], GROUPS, "en")).toBe("Lv.3–Lv.5");
  });
});

describe("quota moments", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("en");
  });

  it("shows the reset in the Campaign's time zone, not the browser's", () => {
    const moment = formatQuotaMoment(RESET, "America/Los_Angeles", "en", i18n.t.bind(i18n));
    expect(moment.weekday).toBe("Sun");
    expect(moment.time).toBe("11:00");
    expect(moment.text).toBe(`Sun 11:00 (${moment.zone})`);
    const bangkok = formatQuotaMoment(RESET, "Asia/Bangkok", "en", i18n.t.bind(i18n));
    expect(bangkok.weekday).toBe("Mon");
    expect(bangkok.time).toBe("02:00");
  });

  it("says how long ago the quota was read", () => {
    const now = new Date("2026-12-11T10:05:00Z").getTime();
    expect(quotaCheckedAgo(null, now, "en")).toBeNull();
    expect(quotaCheckedAgo("2026-12-11T10:04:30Z", now, "en")).toEqual({ justNow: true });
    expect(quotaCheckedAgo("2026-12-11T10:03:00Z", now, "en")).toEqual({
      justNow: false,
      text: "2 minutes ago",
    });
    expect(stallDiagnosisSubtitle("2026-12-11T10:03:00Z", now, "en", i18n.t.bind(i18n))).toBe(
      "Most impactful first. Checked 2 minutes ago.",
    );
  });
});

describe("stall diagnosis rows (zh)", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("zh");
  });

  it("explains a full weekly quota with the way out and when it lifts", () => {
    const [row] = describeStallChecks(
      [
        check(
          Code.WeeklyQuotaGroupsFull,
          Problem,
          { levels: [3, 4, 5, 6, 7], remaining: 0, resumeAt: RESET },
          {
            kind: GQL.AffiliateCampaignStallFixKind.UseLevelGroupWithRoom,
            levels: [2],
            remaining: 246,
          },
        ),
      ],
      ctx("zh"),
    );
    expect(row.title).toBe("TikTok 本周给 Lv.3和Lv.4–Lv.7 达人的邀约额度已用完");
    expect(row.details[0]).toBe(
      "这个计划只找 Lv.3和Lv.4–Lv.7 的达人，这些组本周额度都已用完，TikTok 会拒绝邀请他们。",
    );
    expect(row.details[1]).toMatch(/^周日 11:00（.+）额度恢复后，计划会自动继续发。$/);
    expect(row.fix).toEqual({
      action: "editRequirements",
      text: "想现在继续发：在搜索方向说明里把达人等级放宽到 Lv.2，本周 Lv.2 还剩 246 位。",
    });
  });

  it("says unlimited when the group with room has no limit", () => {
    const [row] = describeStallChecks(
      [
        check(
          Code.WeeklyQuotaGroupsFull,
          Problem,
          { levels: [4, 5, 6, 7], resumeAt: RESET },
          {
            kind: GQL.AffiliateCampaignStallFixKind.UseLevelGroupWithRoom,
            levels: [0, 1],
            remaining: null,
          },
        ),
      ],
      ctx("zh"),
    );
    expect(row.fix?.text).toBe("想现在继续发：在搜索方向说明里把达人等级放宽到 Lv.0–Lv.1，这一组本周不限量。");
  });

  it("calls an unproven link likely, never certain", () => {
    const [row] = describeStallChecks(
      [check(Code.WeeklyQuotaGroupsFull, Likely, { levels: [4, 5, 6, 7], refusalsToday: 96 })],
      ctx("zh"),
    );
    expect(row.title).toBe("可能是 TikTok 本周 Lv.4–Lv.7 的邀约额度已用完");
    expect(row.details).toEqual(["今天有 96 位达人邀请不了，系统会换其他达人补上。"]);
  });

  it("words the shop's daily limit as a problem and as an ok row", () => {
    const rows = describeStallChecks(
      [
        check(Code.ShopDailyLimitReached, Problem, { used: 500, limit: 500, resumeAt: RESET }),
        check(Code.ShopDailyLimitReached, Ok, { remaining: 312, limit: 500, used: 188 }),
      ],
      ctx("zh"),
    );
    expect(rows[0].title).toBe("店铺今天的自动联系上限已用完");
    expect(rows[0].details[0]).toBe("今天已联系 500 位，上限 500 位。");
    expect(rows[0].details[1]).toMatch(/^周日 11:00（.+）恢复。$/);
    expect(rows[1].title).toBe("每日自动联系达人上限：今天还可自动联系 312 位");
  });

  it("says why a campaign is not running, by its status", () => {
    const reason = (status: GQL.AffiliateCampaignStatus) =>
      describeStallChecks(
        [check(Code.CampaignNotRunning, Problem, { campaignStatus: status })],
        ctx("zh"),
      )[0].details[0];
    expect(reason(GQL.AffiliateCampaignStatus.Paused)).toContain("已暂停");
    expect(reason(GQL.AffiliateCampaignStatus.Completed)).toContain("已结束");
    expect(reason(GQL.AffiliateCampaignStatus.Active)).toContain("重新设置");
    expect(reason(GQL.AffiliateCampaignStatus.Active)).toContain("还没有商品");
  });

  it("keeps the older create-limit and retry wording and shows the Provider's reasons as they came", () => {
    const rows = describeStallChecks(
      [
        check(Code.TargetCollaborationCreateLimited, Problem, {
          waitingCount: 12,
          resumeAt: RESET,
        }),
        check(Code.DeliveryRetrying, Problem, {
          waitingCount: 107,
          errorCodes: ["TikTok API error 50001703: sensitive words"],
        }),
        check(Code.TargetCollaborationCreateLimited, Ok),
      ],
      ctx("zh"),
    );
    expect(rows[0].title).toBe("TikTok 定向合作组创建额度暂时受限");
    expect(rows[0].details[0]).toContain("12 条已排程首信");
    expect(rows[1].title).toBe("定向邀请发送失败，正在自动重试");
    expect(rows[1].details[0]).toContain("107 位已安排的达人");
    expect(rows[1].reasons).toEqual(["TikTok API error 50001703: sensitive words"]);
    expect(rows[2].title).toBe("创建定向合作：TikTok 今天没有拒绝");
  });

  it("states only the search numbers the evidence has", () => {
    const rows = describeStallChecks(
      [
        check(
          Code.SearchLowYield,
          Problem,
          { scanned: 1240, matched: 3 },
          {
            kind: GQL.AffiliateCampaignStallFixKind.TurnOffVerticalOnly,
          },
        ),
        check(Code.SearchLowYield, Ok, { scanned: 1240, matched: 410 }),
        check(Code.SearchLowYield, Ok),
      ],
      ctx("zh"),
    );
    expect(rows[0].title).toBe("最近几轮找到的符合条件达人很少");
    expect(rows[0].details[0]).toContain("1,240");
    expect(rows[0].fix).toEqual({
      action: "editCampaign",
      text: "关掉「只找垂类达人」，AI 会在同类达人不够时放宽搜索。",
    });
    expect(rows[1].title).toBe("找达人：今天找到 1,240 位，符合条件 410 位");
    expect(rows[2].title).toBe("找达人：正常");
  });

  it("asks to loosen the requirements when vertical-only is already off", () => {
    const [row] = describeStallChecks(
      [
        check(
          Code.SearchLowYield,
          Problem,
          {},
          {
            kind: GQL.AffiliateCampaignStallFixKind.LoosenCreatorRequirements,
          },
        ),
      ],
      ctx("zh"),
    );
    expect(row.fix).toEqual({ action: "editRequirements", text: "在搜索方向说明里放宽要求，能找到更多达人。" });
  });

  it("names the weekly quota in the shared-limits line only when the shop has one", () => {
    const shared = check(Code.SharedWithOtherCampaigns, Info, { otherCampaignCount: 2 });
    expect(describeStallChecks([shared], ctx("zh"))[0].title).toBe(
      "这家店另外 2 个计划也在用同一份每日自动联系达人上限和每周额度",
    );
    expect(
      describeStallChecks(
        [shared],
        ctx("zh", { kind: GQL.AffiliateOutreachQuotaKind.None, groups: [] }),
      )[0].title,
    ).toBe("这家店另外 2 个计划也在用同一份每日自动联系达人上限");
  });

  it("words a search plan that could not be made, with and without a retry time", () => {
    const [withTime] = describeStallChecks(
      [check(Code.SearchPlanUnavailable, Problem, { resumeAt: RESET })],
      ctx("zh"),
    );
    expect(withTime.title).toMatch(/^AI 暂时没能想出找达人的方向，周日 11:00（.+）会再试$/);
    const [noTime] = describeStallChecks([check(Code.SearchPlanUnavailable, Problem)], ctx("zh"));
    expect(noTime.title).toBe("AI 暂时没能想出找达人的方向，稍后会再试");
  });

  it("skips a check this Panel has no sentence for instead of breaking the list", () => {
    const rows = describeStallChecks(
      [
        check("FUTURE_CHECK" as GQL.AffiliateCampaignStallCheckCode, Problem),
        check(Code.CampaignNotRunning, Ok),
        check(Code.ShopDailyLimitReached, Ok, { remaining: 3 }),
      ],
      ctx("zh"),
    );
    expect(rows.map((row) => row.code)).toEqual([Code.ShopDailyLimitReached]);
  });
});

describe("what the checks say about the page", () => {
  it("sees a problem or a likely cause, not an ok or info row", () => {
    expect(
      hasStallProblem([
        check(Code.ShopDailyLimitReached, Ok),
        check(Code.SharedWithOtherCampaigns, Info),
      ]),
    ).toBe(false);
    expect(hasStallProblem([check(Code.WeeklyQuotaGroupsFull, Likely)])).toBe(true);
  });

  it("flags the funnel only for the weekly quota", () => {
    expect(weeklyQuotaHoldsBack([check(Code.WeeklyQuotaGroupsFull, Likely)])).toBe(true);
    expect(weeklyQuotaHoldsBack([check(Code.ShopDailyLimitReached, Problem)])).toBe(false);
  });
});

describe("quota groups on the card (zh)", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("zh");
  });
  const group = (
    overrides: Partial<GQL.AffiliateOutreachQuotaGroup>,
  ): GQL.AffiliateOutreachQuotaGroup => ({
    levels: [2],
    periodLimit: 500,
    periodUsed: 254,
    bonusLimit: 0,
    bonusUsed: 0,
    limit: 500,
    used: 254,
    remaining: 246,
    targetedByCampaign: false,
    ...overrides,
  });
  const base = { t: i18n.t.bind(i18n), locale: "zh", resetWeekday: "周日" };

  it("shows used against the limit and what is left", () => {
    expect(describeQuotaGroup(group({}), base)).toMatchObject({
      label: "Lv.2",
      valueText: "已用 254 / 500",
      note: "还剩 246",
      tone: "accent",
      exhausted: false,
    });
  });

  it("marks a used-up group and says when it restores", () => {
    expect(
      describeQuotaGroup(
        group({ levels: [3], limit: 200, used: 200, remaining: 0, targetedByCampaign: true }),
        base,
      ),
    ).toMatchObject({ note: "已用完，周日恢复", tone: "warning", exhausted: true, targeted: true });
  });

  it("shows an unlimited group with an empty bar", () => {
    expect(
      describeQuotaGroup(group({ levels: [0, 1], limit: null, remaining: null, used: 1951 }), base),
    ).toMatchObject({
      label: "Lv.0–Lv.1",
      valueText: "已用 1,951 · 不限",
      note: "这一组不限量",
      value: 0,
      tone: "neutral",
      exhausted: false,
    });
  });

  it("treats a group limited to zero as full", () => {
    expect(describeQuotaGroup(group({ limit: 0, used: 0, remaining: 0 }), base)).toMatchObject({
      value: 1,
      max: 1,
      exhausted: true,
    });
  });

  it("words the next tier with the GMV floor in the seller's language", () => {
    const text = describeQuotaNextTier(
      {
        gmvTier: 6,
        gmvFloor: { amount: 12500, currency: "USD" },
        groups: [
          { levels: [2], limit: 2500 },
          { levels: [3], limit: 750 },
          { levels: [4, 5, 6, 7], limit: null },
        ],
      },
      { t: i18n.t.bind(i18n), locale: "zh" },
    );
    expect(text).toContain("可升到档位 6：Lv.2 每周 2,500，Lv.3 每周 750，Lv.4–Lv.7 不限量。");
    expect(text).toContain("12,500");
    expect(describeQuotaNextTier(null, { t: i18n.t.bind(i18n), locale: "zh" })).toBeNull();
  });
});
