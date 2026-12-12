// @vitest-environment jsdom

import { cleanup, fireEvent, render, renderHook, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";

const hoisted = vi.hoisted(() => ({ store: {} as any }));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => hoisted.store }));

import { AccountSettingPanel } from "../../components/rules/AccountSettingPanel.js";
import { BulkShopDialog } from "../../components/rules/BulkShopDialog.js";
import { ShopSourceDialog } from "../../components/rules/ShopSourceDialog.js";
import type { ShopSettingRow } from "../../components/rules/rules-types.js";
import { useSettingValidationSource } from "../../components/rules/useSettingGroup.js";
import type { BulkShopOwnState } from "../../components/rules/useBulkShopOwn.js";
import i18n from "../../i18n/index.js";
import type { AfterSaleDecisionModesValue, CsAfterSaleValue } from "./cs-setting-values.js";
import { csAfterSaleGroup } from "./setting-groups.js";

const { Own } = GQL.ShopSettingSourceMode;
const group = csAfterSaleGroup;
const RULES = "Approve returns within 7 days.";

const { AiDecides, HumanApproval } = GQL.CsAfterSaleDecisionMode;
const ALL_HUMAN: AfterSaleDecisionModesValue = { cancellation: HumanApproval, returnOrReplacement: HumanApproval, refundOnly: HumanApproval };
const CANCELLATION_AI: AfterSaleDecisionModesValue = { ...ALL_HUMAN, cancellation: AiDecides };
/** Click one option of the "Order cancellations" row. */
const choose = (mode: "ai" | "human") =>
  fireEvent.click(
    within(screen.getByRole("radiogroup", { name: "Order cancellations" })).getByRole("radio", {
      name: mode === "ai" ? /^AI decides by your rules/ : /^Hand off first/,
    }),
  );

const needsRules = () => i18n.t("shopSettings.groups.csAfterSale.needsRules");
const value = (rules: string, modes: AfterSaleDecisionModesValue): CsAfterSaleValue => ({ rules, modes });
const validation = () => renderHook(() => useSettingValidationSource(group)).result.current;

beforeEach(async () => {
  hoisted.store = { shops: [], shopSettingDefaults: null };
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

describe("the refund and return group", () => {
  it("is one group that follows or replaces the account setting, with no addition", () => {
    expect(group.group).toBe(GQL.ShopSettingGroup.CsAfterSale);
    expect(group.id).toBe("csAfterSale");
    expect(group.modes).toEqual([GQL.ShopSettingSourceMode.Inherit, GQL.ShopSettingSourceMode.Own]);
    expect(group.isEmptyValue(value("", ALL_HUMAN))).toBe(false);
    expect(group.validationReads).toBeUndefined();
  });

  it("writes the rules and the three modes together, for the account and for a shop", () => {
    const written = value(RULES, CANCELLATION_AI);
    expect(group.toDefaultInput(written)).toEqual({
      group: GQL.ShopSettingGroup.CsAfterSale,
      csAfterSale: { rules: RULES, modes: CANCELLATION_AI },
    });
    expect(group.toShopServicesInput?.(written)).toEqual({
      customerService: { afterSaleRules: RULES, afterSaleDecisionModes: CANCELLATION_AI },
    });
  });

  it("reads the account default and a shop's effective rules and modes back as the same value", () => {
    const defaults = {
      csAfterSale: { revision: 3, updatedAt: "2026-12-06T00:00:00.000Z", value: { rules: RULES, modes: CANCELLATION_AI } },
    } as any;
    expect(group.readAccountSetting(defaults)).toEqual({
      revision: 3,
      updatedAt: "2026-12-06T00:00:00.000Z",
      value: value(RULES, CANCELLATION_AI),
    });
    expect(group.readAccountSetting(null)).toBeNull();
    const shop = { services: { customerService: { afterSaleRules: "Own rules", afterSaleDecisionModes: CANCELLATION_AI } } } as any;
    expect(group.readShopValue(shop)).toEqual(value("Own rules", CANCELLATION_AI));
    expect(group.readShopValue({ services: { customerService: { afterSaleRules: null } } } as any)).toEqual(
      value("", ALL_HUMAN),
    );
    // A round trip through the input keeps the value.
    const input = group.toDefaultInput(value(RULES, CANCELLATION_AI)).csAfterSale!;
    expect(group.equal?.({ rules: input.rules, modes: input.modes as AfterSaleDecisionModesValue }, value(RULES, CANCELLATION_AI))).toBe(true);
  });

  it("tells a changed rule or a changed mode from an unchanged value", () => {
    expect(group.equal?.(value(RULES, ALL_HUMAN), value(RULES, ALL_HUMAN))).toBe(true);
    expect(group.equal?.(value(RULES, ALL_HUMAN), value("Other", ALL_HUMAN))).toBe(false);
    expect(group.equal?.(value(RULES, ALL_HUMAN), value(RULES, CANCELLATION_AI))).toBe(false);
  });
});

describe("a kind cannot be left to the AI where the rules are blank", () => {
  const context = { isAnyBlank: () => false };

  it("gives the seller the reason when any kind is AI_DECIDES and the rules are blank, and only then", () => {
    expect(group.validate?.(value("", CANCELLATION_AI), i18n.t, context)).toBe(needsRules());
    expect(group.validate?.(value("  \n", { ...ALL_HUMAN, refundOnly: AiDecides }), i18n.t, context)).toBe(needsRules());
    expect(group.validate?.(value(RULES, CANCELLATION_AI), i18n.t, context)).toBeNull();
    expect(group.validate?.(value("", ALL_HUMAN), i18n.t, context)).toBeNull();
  });

  it("says it in the seller's words", () => {
    expect(needsRules()).toBe(
      "Add your refund and return rules below before choosing “AI decides by your rules.” Without rules, the AI never approves or rejects a request on its own.",
    );
  });

  describe("for the account setting", () => {
    function open(initial: CsAfterSaleValue) {
      const onSave = vi.fn().mockResolvedValue(true);
      render(
        <AccountSettingPanel
          descriptor={group}
          account={{ revision: 1, updatedAt: "2026-12-06T00:00:00.000Z", value: initial }}
          rows={[]}
          tally={{ following: 0, exceptions: 0, pending: 0, failed: 0, failedByCode: [] }}
          busy={false}
          validation={validation()}
          onSave={onSave}
        />,
      );
      return {
        onSave,
        save: () => screen.getByRole("button", { name: "Save" }) as HTMLButtonElement,
        rules: () => screen.getByRole("textbox", { name: "Account refund and return rules" }),
      };
    }

    it("shows the modes and the rules in one card with one Save button", () => {
      open(value(RULES, ALL_HUMAN));
      expect(screen.getAllByRole("button", { name: "Save" })).toHaveLength(1);
      expect(screen.getByRole("radiogroup", { name: "Order cancellations" })).toBeTruthy();
      expect(screen.getByRole("textbox", { name: "Account refund and return rules" })).toBeTruthy();
    });

    it("blocks on with blank rules, and says why beside Save", () => {
      const { save, onSave } = open(value("", ALL_HUMAN));
      choose("ai");
      expect(save().disabled).toBe(true);
      expect(screen.getByRole("alert").textContent).toBe(needsRules());
      fireEvent.click(save());
      expect(onSave).not.toHaveBeenCalled();
    });

    it("allows every kind on a person's approval, whatever the rules", () => {
      const { save, onSave } = open(value("", CANCELLATION_AI));
      choose("human");
      expect(save().disabled).toBe(false);
      expect(screen.queryByRole("alert")).toBeNull();
      fireEvent.click(save());
      expect(onSave).toHaveBeenCalledWith(value("", ALL_HUMAN));
    });

    it("allows on once the rules are written in the same card, and saves both as one value", () => {
      const { save, onSave, rules } = open(value("", ALL_HUMAN));
      choose("ai");
      expect(save().disabled).toBe(true);
      fireEvent.change(rules(), { target: { value: RULES } });
      expect(save().disabled).toBe(false);
      expect(screen.queryByRole("alert")).toBeNull();
      fireEvent.click(save());
      expect(onSave).toHaveBeenCalledWith(value(RULES, CANCELLATION_AI));
    });
  });

  describe("for one shop's own value", () => {
    const row: ShopSettingRow<CsAfterSaleValue> = {
      id: "a",
      label: "Shop a",
      labelSensitive: false,
      market: "US",
      searchText: "shop a",
      mode: Own,
      addition: "",
      appliedRevision: 1,
      failedAt: null,
      failureCode: null,
      value: value("", ALL_HUMAN),
      platformText: "",
    };

    function open() {
      const onSave = vi.fn().mockResolvedValue(true);
      render(
        <ShopSourceDialog
          descriptor={group}
          row={row}
          accountValue={value(RULES, ALL_HUMAN)}
          validation={validation()}
          busy={false}
          errorKey={null}
          onSave={onSave}
          onClose={vi.fn()}
        />,
      );
      return { onSave, save: () => screen.getByRole("button", { name: "Save" }) as HTMLButtonElement };
    }

    it("reads the shop's own rules, not the account's, and blocks on while they are blank", () => {
      const { save, onSave } = open();
      choose("ai");
      expect(save().disabled).toBe(true);
      expect(screen.getByRole("alert").textContent).toBe(needsRules());
      expect(onSave).not.toHaveBeenCalled();
    });

    it("allows on once the shop's own rules are written", () => {
      const { save, onSave } = open();
      choose("ai");
      fireEvent.change(screen.getByRole("textbox", { name: "This store's refund and return rules" }), {
        target: { value: RULES },
      });
      expect(save().disabled).toBe(false);
      fireEvent.click(save());
      expect(onSave).toHaveBeenCalledWith(Own, "", { value: value(RULES, CANCELLATION_AI), changed: true });
    });
  });

  describe("for several shops at once", () => {
    const row = (id: string): ShopSettingRow<CsAfterSaleValue> => ({
      id,
      label: `Shop ${id}`,
      labelSensitive: false,
      market: "US",
      searchText: `shop ${id}`,
      mode: Own,
      addition: "",
      appliedRevision: 1,
      failedAt: null,
      failureCode: null,
      value: value("", ALL_HUMAN),
      platformText: "",
    });
    const bulk = (): BulkShopOwnState<CsAfterSaleValue> => ({
      running: false,
      progress: null,
      result: null,
      errorKey: null,
      save: vi.fn().mockResolvedValue(true),
      retryFailed: vi.fn().mockResolvedValue(true),
      reset: vi.fn(),
    });

    function open(ids: string[]) {
      const state = bulk();
      render(
        <BulkShopDialog
          descriptor={group}
          rows={ids.map(row)}
          accountValue={value(RULES, ALL_HUMAN)}
          bulk={state}
          validation={validation()}
          busy={false}
          onSaved={vi.fn()}
          onClose={vi.fn()}
        />,
      );
      return { state, save: () => screen.getByRole("button", { name: `Save to ${ids.length} stores` }) as HTMLButtonElement };
    }

    it("blocks on while the value being written has blank rules", () => {
      const { save, state } = open(["a", "b"]);
      choose("ai");
      expect(save().disabled).toBe(true);
      expect(screen.getByRole("alert").textContent).toBe(needsRules());
      fireEvent.click(save());
      expect(state.save).not.toHaveBeenCalled();
    });

    it("writes one value, rules and modes, to every chosen shop", () => {
      const { save, state } = open(["a", "b"]);
      choose("ai");
      fireEvent.change(screen.getByRole("textbox", { name: /refund and return rules/i }), { target: { value: RULES } });
      expect(save().disabled).toBe(false);
      fireEvent.click(save());
      expect(state.save).toHaveBeenCalledWith(["a", "b"], value(RULES, CANCELLATION_AI));
    });
  });
});
