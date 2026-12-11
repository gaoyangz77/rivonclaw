// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import type { DraftCheckFields } from "../affiliate-campaign-draft-check.js";
import { adoptSuggestion } from "../affiliate-campaign-draft-check.js";
import { AffiliateCampaignDraftCheck } from "./AffiliateCampaignDraftCheck.js";

const Field = GQL.AffiliateCampaignDraftSuggestionField;
const { Uniform, Fast } = GQL.AffiliateCampaignOutreachPacingMode;

const fields: DraftCheckFields = {
  dailyTarget: "400",
  endDays: "365",
  strategy: GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
  verticalCreatorsOnly: false,
  outreachPacingMode: Uniform,
};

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

const analysis = (patch: Partial<GQL.AffiliateCampaignDraftAnalysis> = {}) =>
  ({
    verdict: GQL.AffiliateCampaignDraftAnalysisVerdict.Attention,
    sellerKind: GQL.AffiliateCampaignSellerKind.MidSize,
    sellerKindSummary: "这家店的额度已经很大，重点是找到足够多的达人",
    findings: [
      { title: "设置偏窄，每天 3,000 位很难找够", detail: "勾选了只找垂类达人。", factIds: ["f1"] },
      { title: "只找 Lv.3–Lv.7", detail: "本周这两组已用完。", factIds: ["f2"] },
    ],
    suggestions: [
      { field: Field.OutreachPacingMode, value: "FAST", reason: "额度充足，不需要摊到一整天。" },
      { field: Field.DailyOutreachTarget, value: "150", reason: "按本周剩余额度算。" },
    ],
    advice: [
      {
        destination: GQL.AffiliateCampaignDraftAdviceDestination.CreatorRequirements,
        text: "把达人等级放宽到 Lv.2。",
      },
      {
        destination: GQL.AffiliateCampaignDraftAdviceDestination.ShopDailyLimit,
        text: "想每天发更多，需要先调高每日自动联系达人上限。",
      },
      {
        destination: GQL.AffiliateCampaignDraftAdviceDestination.General,
        text: "最想合作的达人单独做一份名单。",
      },
    ],
    quota: {
      kind: GQL.AffiliateOutreachQuotaKind.Weekly,
      gmvTier: 6,
      periodEnd: "2026-12-13T19:00:00.000Z",
      groups: [group([0, 1], null, 1951), group([3], 750, 750, true)],
    },
    shopDailyLimit: 10000,
    otherActiveCampaignCount: 1,
    otherActiveDailyTargetSum: 2000,
    modelVersion: "m",
    analyzedAt: "2026-12-11T00:00:00.000Z",
    ...patch,
  }) as unknown as GQL.AffiliateCampaignDraftAnalysis;

function renderCheck(props: Partial<Parameters<typeof AffiliateCampaignDraftCheck>[0]> = {}) {
  const handlers = {
    onAdopt: vi.fn(),
    onUndo: vi.fn(),
    onRetry: vi.fn(),
    onEditRequirements: vi.fn(),
    onEditStrategy: vi.fn(),
  };
  render(
    <AffiliateCampaignDraftCheck
      editing={false}
      phase="ready"
      analysis={analysis()}
      adoptions={[]}
      fields={fields}
      creatorList={false}
      timeZone="America/Los_Angeles"
      canAdoptStrategy={() => true}
      {...handlers}
      {...props}
    />,
  );
  return handlers;
}

beforeEach(async () => {
  await i18n.changeLanguage("zh");
});
afterEach(cleanup);

describe("AffiliateCampaignDraftCheck", () => {
  it("shows the verdict, the seller-kind sentence with its label, and the findings", () => {
    renderCheck();
    const panel = screen.getByTestId("campaign-draft-check");
    expect(within(panel).getByText("开启前检查")).toBeTruthy();
    expect(within(panel).getByText("有 2 处要注意")).toBeTruthy();
    const kind = screen.getByTestId("campaign-draft-kind");
    expect(kind.textContent).toContain("额度充足，重在数量");
    expect(kind.textContent).toContain("这家店的额度已经很大，重点是找到足够多的达人");
    expect(screen.getByTestId("campaign-draft-findings").textContent).toContain(
      "设置偏窄，每天 3,000 位很难找够",
    );
  });

  it("is titled for saving when a stored campaign is being edited", () => {
    renderCheck({ editing: true });
    expect(screen.getByText("保存前检查")).toBeTruthy();
    expect(screen.getByText("只是建议，不影响保存。")).toBeTruthy();
  });

  it("shows only the sentence for an unclear seller, and 供参考 when there are no findings", () => {
    renderCheck({
      analysis: analysis({ sellerKind: GQL.AffiliateCampaignSellerKind.Unclear, findings: [] }),
    });
    expect(screen.getByTestId("campaign-draft-kind").querySelector(".tk-v1-badge")).toBeNull();
    expect(screen.getByText("供参考")).toBeTruthy();
  });

  it("lists each suggestion as from → to under the wizard's own field label, adoptable with 采用", () => {
    const { onAdopt } = renderCheck();
    const rows = screen.getAllByTestId("campaign-draft-suggestion");
    expect(rows).toHaveLength(2);
    expect(rows[0]!.textContent).toContain("触达节奏");
    expect(rows[0]!.textContent).toContain("均匀触达 → 快速触达");
    expect(rows[1]!.textContent).toContain("每日触达目标");
    expect(rows[1]!.textContent).toContain("每天 400 位 → 每天 150 位");
    fireEvent.click(within(rows[1]!).getByRole("button", { name: "采用" }));
    expect(onAdopt).toHaveBeenCalledWith(
      expect.objectContaining({ field: Field.DailyOutreachTarget, value: 150 }),
    );
  });

  it("marks an adopted suggestion 已采用 with 撤销, reading previous → adopted", () => {
    const parsedFields = { ...fields, dailyTarget: "150" };
    const adoption = adoptSuggestion(
      { field: Field.DailyOutreachTarget, value: 150, reason: "r" },
      fields,
    );
    const { onUndo } = renderCheck({ fields: parsedFields, adoptions: [adoption] });
    const row = screen
      .getAllByTestId("campaign-draft-suggestion")
      .find((candidate) => candidate.getAttribute("data-field") === Field.DailyOutreachTarget)!;
    expect(row.textContent).toContain("已采用，开启后生效");
    expect(row.textContent).toContain("每天 400 位 → 每天 150 位");
    expect(within(row).queryByRole("button", { name: "采用" })).toBeNull();
    fireEvent.click(within(row).getByRole("button", { name: "撤销" }));
    expect(onUndo).toHaveBeenCalledWith(Field.DailyOutreachTarget);
  });

  it("says 已采用，保存后生效 on an edit", () => {
    const adoption = adoptSuggestion(
      { field: Field.DailyOutreachTarget, value: 150, reason: "r" },
      fields,
    );
    renderCheck({
      editing: true,
      fields: { ...fields, dailyTarget: "150" },
      adoptions: [adoption],
    });
    expect(screen.getByText("已采用，保存后生效")).toBeTruthy();
  });

  it("leaves out a suggestion the form already holds", () => {
    renderCheck({ fields: { ...fields, outreachPacingMode: Fast } });
    const rows = screen.getAllByTestId("campaign-draft-suggestion");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.textContent).toContain("每日触达目标");
  });

  it("offers a strategy that is not adoptable as text with a jump to where it is chosen", () => {
    const { onAdopt, onEditStrategy } = renderCheck({
      analysis: analysis({
        suggestions: [
          { field: Field.SelectionStrategy, value: "AI_PRE_APPROVAL", reason: "更精准。" },
        ],
      }),
      canAdoptStrategy: () => false,
    });
    const row = screen.getByTestId("campaign-draft-suggestion");
    expect(row.textContent).toContain("达人筛选方式");
    expect(row.textContent).toContain("达人广场规则 → 人工智能模式");
    expect(within(row).queryByRole("button", { name: "采用" })).toBeNull();
    fireEvent.click(within(row).getByRole("button", { name: "修改达人筛选方式" }));
    expect(onEditStrategy).toHaveBeenCalledOnce();
    expect(onAdopt).not.toHaveBeenCalled();
  });

  it("never lists a strategy on an edit", () => {
    renderCheck({
      editing: true,
      analysis: analysis({
        suggestions: [
          { field: Field.SelectionStrategy, value: "AI_PRE_APPROVAL", reason: "更精准。" },
        ],
      }),
    });
    expect(screen.queryByTestId("campaign-draft-suggestion")).toBeNull();
  });

  it("jumps to 搜索方向说明 from creator-requirements advice, and leaves the other advice as text", () => {
    const { onEditRequirements } = renderCheck();
    const items = screen.getAllByTestId("campaign-draft-advice-item");
    expect(items).toHaveLength(3);
    const buttons = within(screen.getByTestId("campaign-draft-advice")).getAllByRole("button");
    expect(buttons).toHaveLength(1);
    fireEvent.click(within(items[0]!).getByRole("button", { name: "修改搜索方向说明" }));
    expect(onEditRequirements).toHaveBeenCalledOnce();
    expect(items[1]!.textContent).toContain("每日自动联系达人上限");
    expect(items[2]!.textContent).toContain("单独做一份名单");
  });

  it("has no search-direction jump for a creator list, which has no such field", () => {
    renderCheck({ creatorList: true });
    expect(screen.queryByRole("button", { name: "修改搜索方向说明" })).toBeNull();
  });

  it("summarises the weekly quota per group with the reset time, and the shop's limits", () => {
    renderCheck();
    const aside = screen.getByTestId("campaign-draft-quota");
    expect(aside.textContent).toContain("本周额度（整家店）");
    expect(aside.textContent).toContain("GMV 档位 6");
    expect(aside.textContent).toContain("11:00");
    const groups = screen.getAllByTestId("campaign-draft-quota-group");
    expect(groups).toHaveLength(2);
    expect(groups[0]!.textContent).toContain("Lv.0–Lv.1");
    expect(groups[1]!.textContent).toContain("Lv.3");
    expect(groups[1]!.textContent).toContain("本计划在找");
    const limits = screen.getByTestId("campaign-draft-limits").textContent ?? "";
    expect(limits).toContain("每日自动联系达人上限：10,000 位");
    expect(limits).toContain("其他运行中的计划 1 个，每天共 2,000 位。");
  });

  it("shows no quota block for a shop without a weekly quota but still the limits", () => {
    renderCheck({
      analysis: analysis({
        quota: { kind: GQL.AffiliateOutreachQuotaKind.None, groups: [] } as never,
      }),
    });
    expect(screen.queryByTestId("campaign-draft-quota-group")).toBeNull();
    expect(screen.queryByText("本周额度（整家店）")).toBeNull();
    expect(screen.getByTestId("campaign-draft-limits").textContent).toContain(
      "每日自动联系达人上限：10,000 位",
    );
  });

  it("says it is checking while loading", () => {
    renderCheck({ phase: "loading", analysis: null });
    expect(screen.getByText("正在对照额度和历史计划检查…")).toBeTruthy();
  });

  it("says it could not check, offers 重新检查, and says launching is still possible", () => {
    const { onRetry } = renderCheck({ phase: "failed", analysis: null });
    expect(screen.getByTestId("campaign-draft-check-failed").textContent).toContain(
      "暂时没能检查，可以直接开启。",
    );
    fireEvent.click(screen.getByRole("button", { name: "重新检查" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("says 可以直接保存 on an edit that could not be checked", () => {
    renderCheck({ phase: "failed", analysis: null, editing: true });
    expect(screen.getByTestId("campaign-draft-check-failed").textContent).toContain(
      "暂时没能检查，可以直接保存。",
    );
  });

  it("renders nothing before the last step has asked", () => {
    renderCheck({ phase: "idle", analysis: null });
    expect(screen.queryByTestId("campaign-draft-check")).toBeNull();
  });
});
