// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { applyPatch } from "mobx-state-tree";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { entityStore } from "../../store/entity-store.js";
import {
  createBackend,
  createFakeClient,
  planStatus,
  type FakeBackend,
  type StatusOptions,
} from "../../../test/copilot-plan-fixtures.js";
import { CloudLlmQuotaBanner } from "./CloudLlmQuotaBanner.js";

const client = vi.hoisted(() => ({ current: null as ReturnType<typeof createFakeClient> | null }));
vi.mock("../../api/apollo-client.js", () => ({ getClient: () => client.current }));

let backend: FakeBackend;

function open(options: StatusOptions, onNavigate = vi.fn()) {
  backend = createBackend(planStatus(options));
  client.current = createFakeClient(backend);
  applyPatch(entityStore, {
    op: "replace",
    path: "/currentUser",
    value: {
      userId: "user-a",
      email: "a@test.com",
      name: null,
      createdAt: "2026-01-01T00:00:00.000Z",
      defaultRunProfileId: null,
      roleName: null,
    },
  });
  // The cloud model is the default provider, so the quota applies.
  applyPatch(entityStore, {
    op: "replace",
    path: "/providerKeys",
    value: [
      {
        id: "k1",
        provider: "rivonclaw-pro",
        label: "Cloud",
        model: "m",
        isDefault: true,
        proxyUrl: null,
        authType: "api_key",
        baseUrl: null,
        customProtocol: null,
        customModelsJson: null,
        inputModalities: null,
        source: "cloud",
        oauthExpiresAt: null,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
    ],
  });
  render(<CloudLlmQuotaBanner onNavigate={onNavigate} />);
  return onNavigate;
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(() => {
  cleanup();
  applyPatch(entityStore, { op: "replace", path: "/billingOverview", value: null });
  entityStore.copilotPlan.clear();
  applyPatch(entityStore, { op: "replace", path: "/providerKeys", value: [] });
  applyPatch(entityStore, { op: "replace", path: "/currentUser", value: null });
});

describe("CloudLlmQuotaBanner with credit plans", () => {
  it("says credits ran out and opens the plan page", async () => {
    const onNavigate = open({ allowance: 1000, used: 1000 });
    expect(await screen.findByText("TK Copilot credits are used up")).toBeTruthy();
    expect(screen.getByText(/AI actions have paused/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "View plans" }));
    expect(onNavigate).toHaveBeenCalledWith("/account/billing");
    // Credits replace the token windows: the old quota is not read.
    expect(backend.calls).toContain("CopilotPlanStatus");
    expect(backend.calls).not.toContain("AccountLlmBilling");
  });

  it("warns that AI work stops at zero when credits run low", async () => {
    open({ allowance: 1000, used: 920 });
    expect(await screen.findByText("TK Copilot credits are running low")).toBeTruthy();
    expect(screen.getByText(/AI actions pause until they reset/)).toBeTruthy();
  });

  it("stays silent while credits are comfortable", async () => {
    open({ allowance: 1000, used: 100 });
    await waitFor(() => expect(entityStore.copilotPlan.enabled).toBe(true));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("reads the token-window quota, not credits, when credit plans are off", async () => {
    open({ enabled: false, allowance: 1000, used: 1000 });
    await waitFor(() => expect(backend.calls).toContain("AccountLlmBilling"));
    expect(screen.queryByText("TK Copilot credits are used up")).toBeNull();
  });

  it("does not read the quota startup just read; the plan status is still asked", async () => {
    // What the startup overview leaves in the store: the account's token-window quota.
    applyPatch(entityStore, {
      op: "replace",
      path: "/billingOverview",
      value: {
        accountServices: [],
        shops: [],
        accountLlm: {
          planId: "RIVONCLAW_AI_PRO",
          entitlement: {
            scopeType: "ACCOUNT", scopeId: "user-a", coverageScopeType: null, coverageScopeId: null,
            product: "LLM_USAGE", allowed: true, code: "ALLOWED", source: null, subscription: null,
            validUntil: null, usage: [],
          },
        },
      },
    });
    open({ enabled: false, allowance: 1000, used: 10 });
    await waitFor(() => expect(backend.calls).toContain("CopilotPlanStatus"));
    await waitFor(() => expect(entityStore.copilotPlan.enabled).toBe(false));
    expect(backend.calls).not.toContain("AccountLlmBilling");
  });
});

