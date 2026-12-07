// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import panelI18n from "../../i18n/index.js";
import {
  CsRuleTemplateBuilder,
  DEFAULT_CS_ESCALATION_TRIGGERS,
  mergeEscalationTriggersIntoPrompt,
  parseEscalationTriggersFromPrompt,
  synthesizeBusinessPrompt,
  synthesizeEscalationTriggersBlock,
} from "./CsRuleTemplateBuilder.js";

describe("CsRuleTemplateBuilder", () => {
  beforeEach(async () => {
    await panelI18n.changeLanguage("zh");
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("synthesizes structured Chinese rules reflecting category and 3 redlines", () => {
    const prompt = synthesizeBusinessPrompt({
      categoryLabel: "美妆个护",
      refundCap: "upTo15",
      askPhotosFirst: true,
      freezeOnThreat: true,
    });
    expect(prompt).toContain("美妆个护");
    expect(prompt).toContain("≤ $15");
    expect(prompt).toContain("照片");
    expect(prompt).toContain("1 星差评威胁");
  });

  it("applies the template in manual mode only when asked", () => {
    const onApplyPrompt = vi.fn();

    render(<CsRuleTemplateBuilder applyMode="manual" onApplyPrompt={onApplyPrompt} />);

    fireEvent.click(screen.getByRole("button", { name: "3C 数码" }));
    fireEvent.click(screen.getByRole("radio", { name: "≤ $30" }));
    expect(onApplyPrompt).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "套用模板到店规" }));
    expect(onApplyPrompt).toHaveBeenCalledWith(
      expect.stringContaining("3C 数码"),
      expect.anything(),
    );
    expect(onApplyPrompt).toHaveBeenCalledWith(expect.stringContaining("≤ $30"), expect.anything());
  });

  it("supports immediate mode", () => {
    const onApplyPrompt = vi.fn();
    render(<CsRuleTemplateBuilder applyMode="immediate" onApplyPrompt={onApplyPrompt} />);
    fireEvent.click(screen.getByRole("button", { name: "美妆个护" }));
    expect(onApplyPrompt).toHaveBeenCalledWith(
      expect.stringContaining("美妆个护"),
      expect.objectContaining({ category: "beauty" }),
    );
  });

  it("merges and parses escalation trigger conditions without duplicating blocks", () => {
    const basePrompt = "【店铺主营类目】家居日用\n1. 基础回复原则。";
    const triggers = {
      ...DEFAULT_CS_ESCALATION_TRIGGERS,
      damagedNeedsPhoto: false,
    };
    const merged = mergeEscalationTriggersIntoPrompt(basePrompt, triggers);
    expect(merged).toContain("【转人工触发条件】");
    expect(merged).toContain("超出补偿上限或售后规则");
    expect(merged).not.toContain("破损、少件或发错货");

    const updated = mergeEscalationTriggersIntoPrompt(merged, {
      ...triggers,
      damagedNeedsPhoto: true,
      angryOrThreat: false,
    });
    expect(updated.match(/【转人工触发条件】/g)).toHaveLength(1);
    expect(parseEscalationTriggersFromPrompt(updated)).toEqual({
      overCapOrAfterSale: true,
      damagedNeedsPhoto: true,
      angryOrThreat: false,
      missingProductOrLogistics: true,
    });

    const emptyTriggersBlock = synthesizeEscalationTriggersBlock({
      overCapOrAfterSale: false,
      damagedNeedsPhoto: false,
      angryOrThreat: false,
      missingProductOrLogistics: false,
    });
    expect(emptyTriggersBlock).toContain("买家明确要求人工客服");
  });
});
