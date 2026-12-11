// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../../i18n/index.js";
import { AffiliateCampaignLowYieldNotice } from "./AffiliateCampaignLowYieldNotice.js";

const FACTS = { zeroYieldRounds: 20, scanned: 1234, slowedUntil: null };

describe("AffiliateCampaignLowYieldNotice", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("zh");
  });
  afterEach(cleanup);

  it("states the facts and offers both actions", () => {
    const onEdit = vi.fn();
    const onKeep = vi.fn();
    render(
      <AffiliateCampaignLowYieldNotice
        facts={FACTS}
        keeping={false}
        onEdit={onEdit}
        onKeep={onKeep}
      />,
    );

    const notice = screen.getByTestId("campaign-low-yield-notice");
    expect(notice.textContent).toContain("最近 20 轮搜索没有找到新的合格达人");
    expect(notice.textContent).toContain("一共扫描了 1,234 位达人");
    expect(notice.textContent).toContain("放宽硬性条件");
    expect(notice.textContent).not.toContain("已自动放慢");

    fireEvent.click(screen.getByRole("button", { name: "修改条件" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "保持现状" }));
    expect(onKeep).toHaveBeenCalledTimes(1);
  });

  it("says searching was slowed only while the Backend is pacing it down", () => {
    render(
      <AffiliateCampaignLowYieldNotice
        facts={{ ...FACTS, slowedUntil: "2026-12-05T00:00:00.000Z" }}
        keeping={false}
        onEdit={vi.fn()}
        onKeep={vi.fn()}
      />,
    );
    expect(screen.getByTestId("campaign-low-yield-notice").textContent).toContain("搜索已自动放慢");
  });

  it("disables keeping while the dismissal is in flight", () => {
    render(
      <AffiliateCampaignLowYieldNotice facts={FACTS} keeping onEdit={vi.fn()} onKeep={vi.fn()} />,
    );
    expect((screen.getByRole("button", { name: "保持现状" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });
});
