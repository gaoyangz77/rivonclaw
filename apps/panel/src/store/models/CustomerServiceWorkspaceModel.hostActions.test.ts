import { types } from "mobx-state-tree";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { CS_RESPOND_ESCALATION_MUTATION, CS_START_SESSION_MUTATION } from "../../api/shops-queries.js";
import { fetchJson, fetchVoid } from "../../api/client.js";
import { hostSupports } from "../../host/index.js";
import { CustomerServiceWorkspaceModel } from "./CustomerServiceWorkspaceModel.js";

vi.mock("../../api/client.js", () => ({ fetchJson: vi.fn(), fetchVoid: vi.fn() }));
vi.mock("../../host/index.js", () => ({ hostSupports: vi.fn() }));

const escalation = {
  id: "esc-1",
  shopId: "shop",
  conversationId: "chat",
  buyerUserId: "buyer",
  orderId: "order",
  status: GQL.CsEscalationStatus.InProgress,
};

function fixture(mutate: ReturnType<typeof vi.fn>) {
  const Root = types.model({ workspace: CustomerServiceWorkspaceModel });
  const root = Root.create(
    { workspace: { selectedEscalation: escalation, escalationGuidance: "Refund it", escalationResolved: false } },
    { apolloClient: { query: vi.fn(async () => ({ data: {} })), mutate } },
  );
  return root.workspace;
}

const bridge = (on: boolean) => vi.mocked(hostSupports).mockImplementation((...c) => on && c[0] === "csBridge");

beforeEach(() => {
  vi.mocked(fetchJson).mockReset();
  vi.mocked(fetchVoid).mockReset();
});

describe("escalation response per host", () => {
  it("web host: sends csRespond through GraphQL, no Desktop REST", async () => {
    bridge(false);
    const mutate = vi.fn(async () => ({
      data: { csRespond: { ok: true, escalationId: "esc-1", status: "IN_PROGRESS", version: 2, error: null } },
    }));
    const workspace = fixture(mutate);
    await workspace.respondToSelectedEscalation();
    expect(mutate).toHaveBeenCalledWith({
      mutation: CS_RESPOND_ESCALATION_MUTATION,
      variables: { escalationId: "esc-1", decision: "Refund it", instructions: "", resolved: false },
    });
    expect(fetchJson).not.toHaveBeenCalled();
    expect(fetchVoid).not.toHaveBeenCalled();
  });

  it("web host: a failed csRespond surfaces its error", async () => {
    bridge(false);
    const workspace = fixture(vi.fn(async () => ({ data: { csRespond: { ok: false, error: "nope" } } })));
    await expect(workspace.respondToSelectedEscalation()).rejects.toThrow("nope");
  });

  it("desktop host: keeps the Desktop REST call and sends no mutation", async () => {
    bridge(true);
    vi.mocked(fetchJson).mockResolvedValue({ ok: true, status: "IN_PROGRESS", version: 1 });
    const mutate = vi.fn();
    const workspace = fixture(mutate);
    await workspace.respondToSelectedEscalation();
    const [path, init] = vi.mocked(fetchJson).mock.calls[0]!;
    expect(String(path)).toContain("escalation");
    expect(JSON.parse((init as { body: string }).body)).toEqual({
      escalationId: "esc-1",
      decision: "Refund it",
      instructions: "",
      resolved: false,
    });
    expect(mutate).not.toHaveBeenCalled();
  });
});

describe("start AI run per host", () => {
  const item = { shopId: "shop", conversationId: "chat", buyerUserId: "buyer", orderId: "order" };

  it("web host: publishes the manual-start signal through csStartSession", async () => {
    bridge(false);
    const mutate = vi.fn(async () => ({ data: { csStartSession: { type: "MANUAL_START", source: "MANUAL" } } }));
    const workspace = fixture(mutate);
    await workspace.startConversationAiRun(item, "be nice");
    expect(mutate).toHaveBeenCalledWith({
      mutation: CS_START_SESSION_MUTATION,
      variables: {
        shopId: "shop",
        conversationId: "chat",
        buyerUserId: "buyer",
        orderId: "order",
        operatorInstruction: "be nice",
      },
    });
    expect(fetchJson).not.toHaveBeenCalled();
    expect(workspace.isConversationStarting("chat")).toBe(false);
  });

  it("desktop host: keeps the Desktop REST dispatch and sends no mutation", async () => {
    bridge(true);
    vi.mocked(fetchJson).mockResolvedValue({ ok: true });
    const mutate = vi.fn();
    const workspace = fixture(mutate);
    await workspace.startConversationAiRun(item);
    const [, init] = vi.mocked(fetchJson).mock.calls[0]!;
    expect(JSON.parse((init as { body: string }).body)).toMatchObject({
      shopId: "shop",
      conversationId: "chat",
      buyerUserId: "buyer",
      orderId: "order",
    });
    expect(mutate).not.toHaveBeenCalled();
  });
});
