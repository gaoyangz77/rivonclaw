// @vitest-environment jsdom

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { GQL } from "@rivonclaw/core";
import { describe, expect, it, vi, afterEach } from "vitest";
import i18n from "../../i18n/index.js";

vi.mock("../../components/affiliate-team/hooks/useServiceExecutors.js", () => ({
  useServiceExecutors: () => ({ customerService: false, affiliate: false }),
}));
import {
  DeveloperEditor,
  DeveloperIntakeLimits,
  DeveloperCreatorIntake,
} from "../../components/affiliate-team/AffiliateDeveloperEditor.js";
import {
  validDeveloperIntake,
  validDeveloperShopScope,
  developerFormFrom,
  isDeveloperFormDirty,
  writeDeveloperInputFrom,
} from "../../components/affiliate-team/affiliate-developer-form.js";
import { AFFILIATE_CREATOR_UPDATE_TEMPLATE_HEADERS as CREATOR_BULK_UPDATE_TEMPLATE_HEADERS } from "./affiliate-protection-import.js";
import { SHOP_REGIONS } from "../../lib/affiliate-bd-shop-scope.js";

afterEach(cleanup);

describe("optional automatic Creator intake limits", () => {
  function source() {
    return { displayName: "BD", regions: [], shopIds: [], acceptingCreators: true, agentAssistanceMode: GQL.AffiliateAgentAssistanceMode.AiAssisted };
  }
  it("defaults legacy profiles to unlimited with 100/500 editable limits", () => {
    const form = developerFormFrom(source());
    expect(form).toMatchObject({ creatorIntakeLimitsEnabled: false, weeklyCreatorLimit: 100, monthlyCreatorLimit: 500 });
    expect(isDeveloperFormDirty(form, source())).toBe(false);
    const changed = { ...form, creatorIntakeLimitsEnabled: true, weeklyCreatorLimit: 25, monthlyCreatorLimit: 90 };
    expect(isDeveloperFormDirty(changed, source())).toBe(true);
    expect(writeDeveloperInputFrom(changed)).toMatchObject({ creatorIntakeLimitsEnabled: true, weeklyCreatorLimit: 25, monthlyCreatorLimit: 90 });
    expect(isDeveloperFormDirty(developerFormFrom(changed), changed)).toBe(false);
  });
  it("conditionally exposes labelled limits and explains the UTC+8 reset boundaries", async () => {
    await i18n.changeLanguage("zh");
    const form = developerFormFrom(source());
    const setForm = vi.fn();
    const instance = render(<DeveloperIntakeLimits form={form} setForm={setForm} />);
    expect(screen.queryByRole("spinbutton")).toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: "限制自动接收数量" }));
    expect(setForm).toHaveBeenCalledWith({ ...form, creatorIntakeLimitsEnabled: true });
    const enabled = { ...form, creatorIntakeLimitsEnabled: true };
    instance.rerender(<DeveloperIntakeLimits form={enabled} setForm={setForm} />);
    expect(screen.getByRole("spinbutton", { name: "每周上限" })).toHaveProperty("value", "100");
    expect(screen.getByRole("spinbutton", { name: "每月上限" })).toHaveProperty("value", "500");
    expect(screen.getByText(/UTC\+8/)).toBeTruthy();
    fireEvent.change(screen.getByRole("spinbutton", { name: "每周上限" }), { target: { value: "8" } });
    expect(setForm).toHaveBeenCalledWith({ ...enabled, weeklyCreatorLimit: 8 });
    expect(validDeveloperIntake({ ...enabled, weeklyCreatorLimit: 0 })).toBe(false);
    expect(validDeveloperIntake({ ...enabled, monthlyCreatorLimit: 2.5 })).toBe(false);
    expect(validDeveloperIntake({ ...enabled, creatorIntakeLimitsEnabled: false, weeklyCreatorLimit: 0 })).toBe(true);
  });
  it("hides advanced options while intake is paused and preserves the configured limits when toggled", async () => {
    await i18n.changeLanguage("zh");
    const form = { ...developerFormFrom(source()), acceptingCreators: false, creatorIntakeLimitsEnabled: true, weeklyCreatorLimit: 25, monthlyCreatorLimit: 90 };
    const setForm = vi.fn();
    const instance = render(<DeveloperCreatorIntake form={form} setForm={setForm} />);
    expect(screen.getByRole("checkbox", { name: "接收新达人" }).closest("label")?.classList.contains("tk-v1-switch-row")).toBe(true);
    expect(screen.queryByRole("checkbox", { name: "限制自动接收数量" })).toBeNull();
    expect(screen.queryByRole("spinbutton")).toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: "接收新达人" }));
    const accepting = { ...form, acceptingCreators: true };
    expect(setForm).toHaveBeenLastCalledWith(accepting);
    instance.rerender(<DeveloperCreatorIntake form={accepting} setForm={setForm} />);
    expect(screen.getByRole("checkbox", { name: "限制自动接收数量" }).closest("label")?.classList.contains("tk-v1-switch-row")).toBe(true);
    // The limit is a nested block of the intake card, with the quota rules beside it, not a section.
    const limitBlock = screen.getByRole("checkbox", { name: "限制自动接收数量" }).closest('[data-testid="developer-intake-limits"]')!;
    expect(limitBlock.closest('[data-testid="developer-creator-intake"]')).toBe(
      screen.getByRole("checkbox", { name: "接收新达人" }).closest('[data-testid="developer-creator-intake"]'),
    );
    expect(limitBlock.textContent).toMatch(/UTC\+8/);
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.getByRole("spinbutton", { name: "每周上限" })).toHaveProperty("value", "25");
    expect(screen.getByRole("spinbutton", { name: "每月上限" })).toHaveProperty("value", "90");
    fireEvent.click(screen.getByRole("checkbox", { name: "接收新达人" }));
    expect(setForm).toHaveBeenLastCalledWith(form);
    instance.rerender(<DeveloperCreatorIntake form={form} setForm={setForm} />);
    expect(screen.queryByRole("spinbutton")).toBeNull();
  });
  it.each(["en", "zh", "de", "es", "fr", "id", "it", "th"])("has intake copy in %s", language => {
    for (const key of ["intakeLimitsEnabled", "weeklyCreatorLimit", "monthlyCreatorLimit", "creatorIntakeLimitsHint", "creatorIntakeLimitInvalid"]) {
      expect(i18n.exists(`ecommerce.affiliateTeam.${key}`, { lng: language })).toBe(true);
    }
  });
});

describe("Affiliate business developer region editor", () => {
  const developer = {
    displayName: "Regional BD",
    creatorDisplayName: "Creator-facing BD",
    regions: [GQL.ShopRegion.Us],
    shopIds: ["shop-gb-1"],
    acceptingCreators: true,
    agentAssistanceMode: GQL.AffiliateAgentAssistanceMode.AiAssisted,
    businessPrompt: "Keep it warm.",
    deviceId: "device-1",
  };

  it("round-trips the optional Creator-facing name through draft and mutation input", () => {
    const form = developerFormFrom(developer);
    expect(isDeveloperFormDirty(form, developer)).toBe(false);
    expect(isDeveloperFormDirty({ ...form, creatorDisplayName: "Mia" }, developer)).toBe(true);
    expect(writeDeveloperInputFrom(form, "bd-1")).toMatchObject({
      id: "bd-1",
      displayName: "Regional BD",
      creatorDisplayName: "Creator-facing BD",
    });
    expect(writeDeveloperInputFrom({ ...form, creatorDisplayName: "  " })).toMatchObject({
      creatorDisplayName: null,
    });
  });

  it("round-trips the shop access grants and prunes deleted shops from the draft", () => {
    const form = developerFormFrom(developer);
    expect(form).toMatchObject({
      shopScopeMode: "SPECIFIC",
      regions: [GQL.ShopRegion.Us],
      shopIds: ["shop-gb-1"],
    });
    expect(writeDeveloperInputFrom(form, "bd-1")).toMatchObject({
      regions: [GQL.ShopRegion.Us],
      shopIds: ["shop-gb-1"],
    });
    expect(isDeveloperFormDirty({ ...form, shopIds: [] }, developer)).toBe(true);

    const pruned = developerFormFrom(developer, new Set(["another-shop"]));
    expect(pruned.shopIds).toEqual([]);
    expect(writeDeveloperInputFrom(pruned).shopIds).toEqual([]);
  });

  it("sends an empty scope for All shops and blocks Specific with nothing selected", () => {
    const form = developerFormFrom(developer);
    expect(writeDeveloperInputFrom({ ...form, shopScopeMode: "ALL" })).toMatchObject({
      regions: [],
      shopIds: [],
    });
    const openScope = { ...developer, regions: [], shopIds: [] };
    const allShops = developerFormFrom(openScope);
    expect(allShops.shopScopeMode).toBe("ALL");
    expect(validDeveloperShopScope(allShops)).toBe(true);
    const emptySpecific = { ...allShops, shopScopeMode: "SPECIFIC" as const };
    expect(validDeveloperShopScope(emptySpecific)).toBe(false);
    expect(isDeveloperFormDirty(emptySpecific, openScope)).toBe(true);
  });

  it("round-trips the outreach device draft and stores blank as unbound", () => {
    const form = developerFormFrom(developer);
    expect(form.deviceId).toBe("device-1");
    expect(isDeveloperFormDirty({ ...form, deviceId: "device-2" }, developer)).toBe(true);
    expect(isDeveloperFormDirty({ ...form, deviceId: "" }, developer)).toBe(true);
    expect(writeDeveloperInputFrom(form, "bd-1")).toMatchObject({ deviceId: "device-1" });
    expect(writeDeveloperInputFrom({ ...form, deviceId: "  " })).toMatchObject({ deviceId: null });
    const legacyForm = developerFormFrom({ ...developer, deviceId: null });
    expect(legacyForm.deviceId).toBe("");
    expect(isDeveloperFormDirty(legacyForm, { ...developer, deviceId: null })).toBe(false);
  });

  it("web: omits the outreach device so the current binding is kept", () => {
    const form = developerFormFrom({ ...developer, executor: "BACKEND" });
    expect(form.executor).toBe("BACKEND");
    const input = writeDeveloperInputFrom(form, "bd-1", { includeDevice: false });
    expect("deviceId" in input).toBe(false);
    expect(input).toMatchObject({ id: "bd-1" });
  });

  it("uses the saved mutation response as a stable dirty-state baseline", () => {
    const staleWorkspaceDeveloper = developer;
    const savedDeveloper = {
      ...developer,
      businessPrompt: "Move accepted collaborations to WhatsApp.",
    };
    const savedForm = developerFormFrom(savedDeveloper);

    expect(isDeveloperFormDirty(savedForm, staleWorkspaceDeveloper)).toBe(true);
    expect(isDeveloperFormDirty(savedForm, savedForm)).toBe(false);
  });

  it("renders only supported shop regions and has no other-region option", () => {
    const t = ((key: string, options?: Record<string, unknown>) =>
      String(options?.defaultValue ?? key)) as never;
    render(
      <DeveloperEditor
        form={{
          displayName: "Regional BD",
          creatorDisplayName: "Creator-facing BD",
          shopScopeMode: "ALL" as const,
          regions: [],
          shopIds: [],
          executor: null,
          acceptingCreators: true,
          creatorIntakeLimitsEnabled: false,
          weeklyCreatorLimit: 100,
          monthlyCreatorLimit: 500,
          agentAssistanceMode: GQL.AffiliateAgentAssistanceMode.AiAssisted,
          businessPrompt: "",
          deviceId: "",
          escalationChannelId: "",
          escalationRecipientId: "",
        }}
        setForm={vi.fn()}
        onCancel={vi.fn()}
        onSave={vi.fn()}
        saving={false}
        myDeviceId="device-1"
        t={t}
      />,
    );

    expect(SHOP_REGIONS).toEqual(Object.values(GQL.ShopRegion));
    expect(SHOP_REGIONS).not.toContain("ROW");
    // "All shops" is an explicit choice: no region/shop checkboxes until the
    // supervisor picks "specific", leaving the acceptingCreators, intake-limit
    // and outreach-device toggles.
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    expect(screen.getByDisplayValue("Regional BD")).toBeTruthy();
    expect(screen.getByDisplayValue("Creator-facing BD")).toBeTruthy();
  });
});

describe("Affiliate business developer detail from creators", () => {
  it("reuses the existing detail modal in place without changing routes", () => {
    const rosterSource = readFileSync(
      resolve(process.cwd(), "src/components/affiliate-team/hooks/useAffiliateDeveloperRoster.ts"),
      "utf8",
    );
    const modalSource = readFileSync(
      resolve(process.cwd(), "src/components/affiliate-team/AffiliateDeveloperDetailModal.tsx"),
      "utf8",
    );
    const creatorsSource = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );

    expect(creatorsSource).toContain("<AffiliateDeveloperDetailHost");
    expect(creatorsSource).toContain(
      "developer={businessDeveloperById.get(detailBusinessDeveloperId)!}",
    );
    expect(creatorsSource).toContain("onClose={() => setDetailBusinessDeveloperId(null)}");
    expect(creatorsSource).not.toContain('params.set("developerId"');
    expect(rosterSource).toContain(
      "if (!detailOnlyDeveloper || detailSummary || developerPageQuery.loading) return;",
    );
    expect(rosterSource).toContain("openDeveloperDetail(summary)");
    expect(modalSource).toContain("<TkModalBody scroll>");
  });
});

describe("Affiliate Creator bulk update template", () => {
  it("keeps the existing column names for row-scoped overrides", () => {
    expect(CREATOR_BULK_UPDATE_TEMPLATE_HEADERS).toEqual([
      "creator_username",
      "creator_uid_note",
      "creator_note",
      "bd_name",
      "protection_action",
      "protection_note",
      "add_manual_tag_1",
      "add_manual_tag_2",
      "add_manual_tag_3",
      "add_manual_tag_4",
      "add_manual_tag_5",
    ]);
    expect(CREATOR_BULK_UPDATE_TEMPLATE_HEADERS).not.toContain("platform");
    expect(CREATOR_BULK_UPDATE_TEMPLATE_HEADERS).not.toContain("creator_open_id");
  });
});

describe("Affiliate Creator bulk update failed-rows export button", () => {
  // The import preview needs the whole page's Apollo/MST wiring to render, so the
  // gating is pinned at the source level like the other page-structure checks here.
  const modalSource = readFileSync(
    resolve(__dirname, "components/AffiliateCreatorImportPreviewStep.tsx"),
    "utf8",
  );
  const importSource = readFileSync(
    resolve(__dirname, "hooks/useAffiliateCreatorImport.ts"),
    "utf8",
  );

  it("renders only when at least one preview row is in the ERROR disposition", () => {
    expect(modalSource).toMatch(
      /protectionPreviewCounts\.ERROR > 0 && \(\s*<TkButton[^>]*>[\s\S]*?exportFailedProtectionRows\(\)[\s\S]*?disabled=\{protectionImportBusy\}[\s\S]*?ecommerce\.affiliateTeam\.exportFailedRows/u,
    );
  });

  it("exports only ERROR rows with the original cells and the preview's own error text", () => {
    expect(importSource).toContain(
      'classifyAffiliateProtectionPreviewRow(row) === "ERROR" && row.error',
    );
    expect(importSource).toContain("sourceValues: row.sourceValues");
  });

  it("starts the import in the BD-only mode, so an upload does not clear protection, tags or notes unless asked", () => {
    expect(importSource).toContain('DEFAULT_CREATOR_UPDATE_MODE: "FULL" | "BD_ONLY" = "BD_ONLY"');
    expect(importSource).not.toContain('setCreatorUpdateMode("FULL")');
  });
});
