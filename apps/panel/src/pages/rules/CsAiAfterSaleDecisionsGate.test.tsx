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
import type { AfterSaleDecisionModesValue } from "./cs-setting-values.js";
import { csAfterSaleRulesGroup, csAiAfterSaleDecisionsGroup } from "./setting-groups.js";

const { Own } = GQL.ShopSettingSourceMode;
const group = csAiAfterSaleDecisionsGroup;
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

/** The shops and defaults of the store as the validation reads them. */
function installStore(options: { accountRules: string | null; shopRules: Record<string, string | null> }) {
  hoisted.store = {
    shopSettingDefaults: options.accountRules === null
      ? null
      : { csAfterSaleRules: { revision: 1, updatedAt: "2026-12-06T00:00:00.000Z", value: options.accountRules } },
    shops: Object.entries(options.shopRules).map(([id, afterSaleRules]) => ({
      id,
      services: { customerService: { afterSaleRules } },
    })),
  };
}

function source() {
  return renderHook(() => useSettingValidationSource(group)).result.current;
}

const needsRules = () => i18n.t("shopSettings.groups.csAiAfterSaleDecisions.needsRules");

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

describe("the refund and return rules group", () => {
  it("is a text group that follows, adds to or replaces the account setting, with a blank start", () => {
    expect(csAfterSaleRulesGroup.group).toBe(GQL.ShopSettingGroup.CsAfterSaleRules);
    expect(csAfterSaleRulesGroup.modes).toEqual([
      GQL.ShopSettingSourceMode.Inherit,
      GQL.ShopSettingSourceMode.Append,
      GQL.ShopSettingSourceMode.Own,
    ]);
    expect(csAfterSaleRulesGroup.isEmptyValue("  \n")).toBe(true);
    expect(csAfterSaleRulesGroup.isEmptyValue(RULES)).toBe(false);
  });

  it("writes the account setting and a shop's own value into their own fields", () => {
    expect(csAfterSaleRulesGroup.toDefaultInput(RULES)).toEqual({
      group: GQL.ShopSettingGroup.CsAfterSaleRules,
      csAfterSaleRules: RULES,
    });
    expect(csAfterSaleRulesGroup.toShopServicesInput?.(RULES)).toEqual({
      customerService: { afterSaleRules: RULES },
    });
  });

  it("reads the account setting and a shop's effective rules, blank when the backend sent none", () => {
    installStore({ accountRules: RULES, shopRules: { a: "Own rules", b: null } });
    const { csAfterSaleRules } = hoisted.store.shopSettingDefaults;
    expect(csAfterSaleRulesGroup.readAccountSetting(hoisted.store.shopSettingDefaults)).toBe(csAfterSaleRules);
    const [a, b] = hoisted.store.shops;
    expect(csAfterSaleRulesGroup.readShopValue(a)).toBe("Own rules");
    expect(csAfterSaleRulesGroup.readShopValue(b)).toBe("");
  });
});

describe("the validation source behind the AI refunds and returns switch", () => {
  it("asks the account's rules for the account setting", () => {
    installStore({ accountRules: "", shopRules: { a: RULES } });
    expect(source().forAccount().isAnyBlank(GQL.ShopSettingGroup.CsAfterSaleRules)).toBe(true);
    installStore({ accountRules: RULES, shopRules: { a: "" } });
    expect(source().forAccount().isAnyBlank(GQL.ShopSettingGroup.CsAfterSaleRules)).toBe(false);
  });

  it("treats an account that never saved rules as blank", () => {
    installStore({ accountRules: null, shopRules: {} });
    expect(source().forAccount().isAnyBlank(GQL.ShopSettingGroup.CsAfterSaleRules)).toBe(true);
  });

  it("asks each chosen shop's effective rules, and one blank shop is enough", () => {
    installStore({ accountRules: "", shopRules: { a: RULES, b: "   ", c: RULES } });
    const { forShops } = source();
    const ask = (ids: string[]) => forShops(ids).isAnyBlank(GQL.ShopSettingGroup.CsAfterSaleRules);
    expect(ask(["a"])).toBe(false);
    expect(ask(["b"])).toBe(true);
    expect(ask(["a", "c"])).toBe(false);
    expect(ask(["a", "b", "c"])).toBe(true);
  });

  it("refuses a question about a group the validation did not declare", () => {
    installStore({ accountRules: RULES, shopRules: {} });
    expect(() => source().forAccount().isAnyBlank(GQL.ShopSettingGroup.CsBusinessPrompt)).toThrow(/validationReads/);
  });
});

describe("a kind cannot be left to the AI where the rules are blank", () => {
  const blank = { isAnyBlank: () => true };
  const filled = { isAnyBlank: () => false };

  it("gives the seller the reason when any kind is AI_DECIDES, and only then", () => {
    expect(group.validate?.(CANCELLATION_AI, i18n.t, blank)).toBe(needsRules());
    expect(group.validate?.({ ...ALL_HUMAN, refundOnly: AiDecides }, i18n.t, blank)).toBe(needsRules());
    expect(group.validate?.(CANCELLATION_AI, i18n.t, filled)).toBeNull();
    expect(group.validate?.(ALL_HUMAN, i18n.t, blank)).toBeNull();
  });

  it("says it in the seller's words", () => {
    expect(needsRules()).toBe(
      "Add your refund and return rules below before choosing “AI decides by your rules.” Without rules, the AI never approves or rejects a request on its own.",
    );
  });

  describe("for the account setting", () => {
    function open(accountRules: string, value: AfterSaleDecisionModesValue) {
      installStore({ accountRules, shopRules: {} });
      const onSave = vi.fn().mockResolvedValue(true);
      render(
        <AccountSettingPanel
          descriptor={group}
          account={{ revision: 1, updatedAt: "2026-12-06T00:00:00.000Z", value }}
          rows={[]}
          tally={{ following: 0, exceptions: 0, pending: 0, failed: 0, failedByCode: [] }}
          busy={false}
          validation={source()}
          onSave={onSave}
        />,
      );
      return { onSave, save: () => screen.getByRole("button", { name: "Save" }) as HTMLButtonElement };
    }

    it("blocks on with blank rules, and says why beside Save", () => {
      const { save, onSave } = open("", ALL_HUMAN);
      choose("ai");
      expect(save().disabled).toBe(true);
      expect(screen.getByRole("alert").textContent).toBe(needsRules());
      fireEvent.click(save());
      expect(onSave).not.toHaveBeenCalled();
    });

    it("allows every kind on a person's approval, whatever the rules", () => {
      const { save, onSave } = open("", CANCELLATION_AI);
      choose("human");
      expect(save().disabled).toBe(false);
      expect(screen.queryByRole("alert")).toBeNull();
      fireEvent.click(save());
      expect(onSave).toHaveBeenCalledWith(ALL_HUMAN);
    });

    it("allows on once the rules exist", () => {
      const { save, onSave } = open(RULES, ALL_HUMAN);
      choose("ai");
      expect(save().disabled).toBe(false);
      fireEvent.click(save());
      expect(onSave).toHaveBeenCalledWith(CANCELLATION_AI);
    });
  });

  describe("for one shop's own value", () => {
    const row: ShopSettingRow<AfterSaleDecisionModesValue> = {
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
      value: ALL_HUMAN,
      platformText: "",
    };

    function open(shopRules: string) {
      installStore({ accountRules: RULES, shopRules: { a: shopRules } });
      const onSave = vi.fn().mockResolvedValue(true);
      render(
        <ShopSourceDialog
          descriptor={group}
          row={row}
          accountValue={ALL_HUMAN}
          validation={source()}
          busy={false}
          errorKey={null}
          onSave={onSave}
          onClose={vi.fn()}
        />,
      );
      return { onSave, save: () => screen.getByRole("button", { name: "Save" }) as HTMLButtonElement };
    }

    it("reads that shop's effective rules, not the account's", () => {
      const { save, onSave } = open("");
      choose("ai");
      expect(save().disabled).toBe(true);
      expect(screen.getByRole("alert").textContent).toBe(needsRules());
      expect(onSave).not.toHaveBeenCalled();
    });

    it("allows on when the shop has rules", () => {
      const { save, onSave } = open(RULES);
      choose("ai");
      expect(save().disabled).toBe(false);
      fireEvent.click(save());
      expect(onSave).toHaveBeenCalledWith(Own, "", { value: CANCELLATION_AI, changed: true });
    });

    it("allows off when the shop has none", () => {
      const { save } = open("");
      choose("ai");
      choose("human");
      expect(screen.queryByRole("alert")).toBeNull();
      expect(save().disabled).toBe(true); // unchanged: nothing to save
    });
  });

  describe("for several shops at once", () => {
    const row = (id: string): ShopSettingRow<AfterSaleDecisionModesValue> => ({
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
      value: ALL_HUMAN,
      platformText: "",
    });
    const bulk = (): BulkShopOwnState<AfterSaleDecisionModesValue> => ({
      running: false,
      progress: null,
      result: null,
      errorKey: null,
      save: vi.fn().mockResolvedValue(true),
      retryFailed: vi.fn().mockResolvedValue(true),
      reset: vi.fn(),
    });

    function open(shopRules: Record<string, string>, ids: string[]) {
      installStore({ accountRules: RULES, shopRules });
      const state = bulk();
      render(
        <BulkShopDialog
          descriptor={group}
          rows={ids.map(row)}
          accountValue={ALL_HUMAN}
          bulk={state}
          validation={source()}
          busy={false}
          onSaved={vi.fn()}
          onClose={vi.fn()}
        />,
      );
      return { state, save: () => screen.getByRole("button", { name: `Save to ${ids.length} stores` }) as HTMLButtonElement };
    }

    it("blocks on when any one of the shops has blank rules", () => {
      const { save, state } = open({ a: RULES, b: "" }, ["a", "b"]);
      choose("ai");
      expect(save().disabled).toBe(true);
      expect(screen.getByRole("alert").textContent).toBe(needsRules());
      fireEvent.click(save());
      expect(state.save).not.toHaveBeenCalled();
    });

    it("allows on when every shop has rules", () => {
      const { save, state } = open({ a: RULES, b: RULES }, ["a", "b"]);
      choose("ai");
      expect(save().disabled).toBe(false);
      fireEvent.click(save());
      expect(state.save).toHaveBeenCalledWith(["a", "b"], CANCELLATION_AI);
    });
  });
});
