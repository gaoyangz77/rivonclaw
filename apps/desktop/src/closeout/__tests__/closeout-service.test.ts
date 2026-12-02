import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CLOSEOUT_SUBMITTED_SETTING_KEY,
  CloseoutService,
  selectReleaseTargets,
  type CloseoutServiceDeps,
} from "../closeout-service.js";
import { type CloseoutSnapshot, type DesktopCloseoutCommand } from "../closeout-types.js";
import { buildSubmitInput } from "../closeout-upload.js";

const RECEIPT = {
  submittedAt: "2026-12-02T10:00:00.000Z",
  wechatAccounts: 1,
  feishuAccounts: 1,
  scheduledTasks: 0,
  files: 0,
};

function makeHarness(overrides: Partial<CloseoutServiceDeps> = {}) {
  const settings = new Map<string, string>();
  const status = {
    enabled: false,
    submittedAt: "",
    lastReleasedAt: "",
  };
  const graphqlFetch = vi.fn(async (query: string, vars?: Record<string, unknown>, options?: unknown) => {
    void options;
    if (query.includes("SubmitDesktopCloseout")) return { submitDesktopCloseout: RECEIPT };
    if (query.includes("DesktopCloseoutStatus")) {
      return {
        desktopCloseoutStatus: { submitted: false, submittedAt: null, lastReleaseRequestId: null, lastReleasedAt: null },
      };
    }
    throw new Error(`unexpected ${query} ${JSON.stringify(vars)}`);
  });
  const events: string[] = [];
  // What this machine still holds: removal takes the row out, as the real channel manager does.
  const rows = {
    feishu: [{ channelId: "feishu", accountId: "default", name: null, config: { appId: "a", appSecret: "s" }, createdAt: 0, updatedAt: 0 }],
    "openclaw-weixin": [{ channelId: "openclaw-weixin", accountId: "w1-im-bot", name: null, config: {}, createdAt: 0, updatedAt: 0 }],
  } as Record<string, Array<{ channelId: string; accountId: string; name: null; config: Record<string, unknown>; createdAt: number; updatedAt: number }>>;
  const removeAccountAndWait = vi.fn(async (channelId: string, accountId: string) => {
    events.push(`remove:${channelId}/${accountId}`);
    rows[channelId] = (rows[channelId] ?? []).filter((row) => row.accountId !== accountId);
  });
  const deps: CloseoutServiceDeps = {
    authSession: { graphqlFetch, getAccessToken: () => "jwt" } as never,
    locale: "en",
    deviceId: "dev-1",
    appVersion: "9.9.9",
    settings: {
      get: (k) => settings.get(k),
      set: (k, v) => void settings.set(k, v),
      delete: (k) => settings.delete(k),
    },
    status: {
      setCloseoutEnabled: (v) => void (status.enabled = v),
      setCloseoutSubmittedAt: (v) => void (status.submittedAt = v),
      setCloseoutLastReleasedAt: (v) => void (status.lastReleasedAt = v),
    },
    getStateDir: () => "/unused",
    getRpc: () => ({
      request: (async () => ({
        jobs: [],
        total: 0,
        offset: 0,
        limit: 200,
        hasMore: false,
        nextOffset: null,
        snapshotRevision: "r",
      })) as never,
    }),
    channels: {
      storage: {
        channelAccounts: {
          list: (channelId: string) => rows[channelId] ?? [],
        },
        channelRecipients: { getRecipientMeta: () => ({}) },
      },
      recipientsFor: () => ({ allowlist: [], labels: {}, owners: {}, pairingRequests: [] }),
      removeAccountAndWait,
    },
    releaseUploadRetryDelaysMs: [],
    sleep: async () => {},
    now: () => new Date("2026-12-02T11:30:00.000Z"),
    ...overrides,
  };
  return { deps, settings, status, graphqlFetch, removeAccountAndWait, events, rows };
}

// The weixin credential file is read from disk by the collector; point the state dir at a temp dir.
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach } from "vitest";

const tempDirs: string[] = [];
function stateDirWithWeixin(): string {
  const dir = mkdtempSync(join(tmpdir(), "closeout-service-"));
  tempDirs.push(dir);
  mkdirSync(join(dir, "openclaw-weixin", "accounts"), { recursive: true });
  writeFileSync(join(dir, "openclaw-weixin", "accounts", "w1-im-bot.json"), JSON.stringify({ token: "T" }));
  return dir;
}
afterEach(() => {
  for (const d of tempDirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

const COMMAND: DesktopCloseoutCommand = {
  requestId: "req-1",
  kind: "RELEASE_CHANNELS",
  channelAccountIds: [],
  issuedAt: "2026-12-02T11:00:00.000Z",
};

describe("CloseoutService gate state", () => {
  it("turns the gate on and starts from the local flag", () => {
    const h = makeHarness();
    const service = new CloseoutService(h.deps);
    service.start();
    expect(h.status).toMatchObject({ enabled: true, submittedAt: "" });

    h.settings.set(CLOSEOUT_SUBMITTED_SETTING_KEY, "2026-11-30T00:00:00.000Z");
    new CloseoutService(h.deps).start();
    expect(h.status.submittedAt).toBe("2026-11-30T00:00:00.000Z");
  });

  it("lets the backend override the local flag in both directions", async () => {
    const h = makeHarness();
    h.settings.set(CLOSEOUT_SUBMITTED_SETTING_KEY, "2026-11-30T00:00:00.000Z");
    const service = new CloseoutService(h.deps);
    service.start();
    await service.confirmWithBackend(); // backend says not submitted
    expect(h.status.submittedAt).toBe("");
    expect(h.settings.has(CLOSEOUT_SUBMITTED_SETTING_KEY)).toBe(false);

    h.graphqlFetch.mockResolvedValueOnce({
      desktopCloseoutStatus: {
        submitted: true,
        submittedAt: "2026-12-01T00:00:00.000Z",
        lastReleaseRequestId: "old",
        lastReleasedAt: "2026-12-01T01:00:00.000Z",
      },
    } as never);
    await service.confirmWithBackend();
    expect(h.status).toMatchObject({
      submittedAt: "2026-12-01T00:00:00.000Z",
      lastReleasedAt: "2026-12-01T01:00:00.000Z",
    });
    // a release the backend already recorded is not run again
    await service.handleReleaseCommand({ ...COMMAND, requestId: "old" });
    expect(h.removeAccountAndWait).not.toHaveBeenCalled();
  });

  it("keeps the local answer when the backend cannot be reached", async () => {
    const h = makeHarness();
    h.settings.set(CLOSEOUT_SUBMITTED_SETTING_KEY, "2026-11-30T00:00:00.000Z");
    h.graphqlFetch.mockRejectedValueOnce(new Error("offline"));
    const service = new CloseoutService(h.deps);
    service.start();
    await expect(service.confirmWithBackend()).rejects.toThrow("offline");
    expect(h.status.submittedAt).toBe("2026-11-30T00:00:00.000Z");
  });
});

describe("CloseoutService.submitUserMigration", () => {
  it("uploads to the dedicated closeout endpoint and enters deprecated mode", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin });
    const service = new CloseoutService(h.deps);
    service.start();
    const result = await service.submitUserMigration();
    expect(result.receipt).toEqual(RECEIPT);
    expect(h.status.submittedAt).toBe(RECEIPT.submittedAt);
    expect(h.settings.get(CLOSEOUT_SUBMITTED_SETTING_KEY)).toBe(RECEIPT.submittedAt);

    const call = h.graphqlFetch.mock.calls.find(([q]) => q.includes("SubmitDesktopCloseout"))!;
    expect((call[2] as { url: string }).url).toMatch(/\/graphql\/desktop-closeout$/);
    const input = (call[1] as { input: Record<string, unknown> }).input;
    expect(Object.keys(input).sort()).toEqual(
      ["appVersion", "channelsJson", "deviceId", "files", "reason", "releasedAt", "scheduledTasksJson"].sort(),
    );
    expect(input).toMatchObject({
      deviceId: "dev-1",
      appVersion: "9.9.9",
      reason: "USER_MIGRATION",
      releasedAt: "2026-12-02T11:30:00.000+00:00",
    });
    const channels = JSON.parse(input.channelsJson as string);
    expect(Object.keys(channels).sort()).toEqual(["aliases", "feishu", "recipients", "weixin"]);
    expect(channels.feishu.accounts.default).toEqual({ appId: "a", appSecret: "s", domain: "feishu" });
    expect(JSON.parse(input.scheduledTasksJson as string)).toEqual({ cronJobs: [] });
  });

  it("refuses without a session, a gateway, or a device id, with a named code, and stays blocked", async () => {
    const signedOut = makeHarness({
      authSession: { graphqlFetch: vi.fn(), getAccessToken: () => null } as never,
    });
    await expect(new CloseoutService(signedOut.deps).submitUserMigration()).rejects.toMatchObject({
      code: "NOT_SIGNED_IN",
    });
    const noGateway = makeHarness({ getRpc: () => null });
    await expect(new CloseoutService(noGateway.deps).submitUserMigration()).rejects.toMatchObject({
      code: "GATEWAY_NOT_READY",
    });
    const noDevice = makeHarness({ deviceId: "unknown" });
    await expect(new CloseoutService(noDevice.deps).submitUserMigration()).rejects.toMatchObject({
      code: "DEVICE_ID_UNKNOWN",
    });
    expect(noDevice.status.submittedAt).toBe("");
  });

  it("reports an upload failure as UPLOAD_FAILED and does not mark the device submitted", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin });
    h.graphqlFetch.mockRejectedValueOnce(new Error("payload too large"));
    const service = new CloseoutService(h.deps);
    await expect(service.submitUserMigration()).rejects.toMatchObject({
      code: "UPLOAD_FAILED",
      message: "payload too large",
    });
    expect(h.status.submittedAt).toBe("");
    expect(h.settings.has(CLOSEOUT_SUBMITTED_SETTING_KEY)).toBe(false);
  });
});

describe("CloseoutService.submitUserMigration - hard cutover order", () => {
  function submitted(h: ReturnType<typeof makeHarness>) {
    return h.graphqlFetch.mock.calls
      .filter(([q]) => q.includes("SubmitDesktopCloseout"))
      .map(([, vars]) => (vars as { input: Record<string, unknown> }).input);
  }

  it("collects, removes every collected account, takes releasedAt after the last removal, then uploads", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin });
    // the clock only ticks once removal is over: releasedAt must be read after it
    let clock = 0;
    const removed = () => h.events.filter((e) => e.startsWith("remove:")).length;
    const stamps: Array<{ atRemoved: number }> = [];
    h.deps.now = () => {
      stamps.push({ atRemoved: removed() });
      return new Date(Date.UTC(2026, 11, 2, 11, 30, clock++));
    };
    h.removeAccountAndWait.mockImplementation(async (channelId, accountId) => {
      await new Promise((r) => setTimeout(r, 5));
      h.events.push(`remove:${channelId}/${accountId}`);
    });
    h.graphqlFetch.mockImplementation(async () => {
      h.events.push("upload");
      return { submitDesktopCloseout: RECEIPT };
    });

    const service = new CloseoutService(h.deps);
    const result = await service.submitUserMigration();

    expect(h.events).toEqual([
      "remove:openclaw-weixin/w1-im-bot",
      "remove:feishu/default",
      "upload",
    ]);
    expect(stamps).toEqual([{ atRemoved: 2 }]);
    const [input] = submitted(h);
    expect(input).toMatchObject({ reason: "USER_MIGRATION", releasedAt: "2026-12-02T11:30:00.000+00:00" });
    expect("releaseRequestId" in input).toBe(false);
    // collected before removal: the report still holds what was removed
    const channels = JSON.parse(input.channelsJson as string);
    expect(channels.weixin.accounts["w1-im-bot"]).toBeDefined();
    expect(channels.feishu.accounts.default).toBeDefined();
    expect(result.receipt).toEqual(RECEIPT);
    expect(h.status.submittedAt).toBe(RECEIPT.submittedAt);
    expect(h.status.lastReleasedAt).toBe("2026-12-02T11:30:00.000+00:00");
  });

  it("removes only the accounts that were collected; one without credentials stays and is reported as skipped", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin });
    h.rows["openclaw-weixin"]!.push({ channelId: "openclaw-weixin", accountId: "nofile-im-bot", name: null, config: {}, createdAt: 0, updatedAt: 0 });
    h.rows.feishu!.push({ channelId: "feishu", accountId: "empty", name: null, config: {}, createdAt: 0, updatedAt: 0 });

    const result = await new CloseoutService(h.deps).submitUserMigration();

    expect(h.events.sort()).toEqual(["remove:feishu/default", "remove:openclaw-weixin/w1-im-bot"]);
    expect(result.skipped).toEqual({ weixin: ["nofile-im-bot"], feishu: ["empty"] });
  });

  it("stamps releasedAt and reports even when this machine holds no account to remove", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin });
    h.rows.feishu = [];
    h.rows["openclaw-weixin"] = [];
    await new CloseoutService(h.deps).submitUserMigration();
    expect(h.removeAccountAndWait).not.toHaveBeenCalled();
    expect(submitted(h)[0]).toMatchObject({ releasedAt: "2026-12-02T11:30:00.000+00:00" });
  });

  it("removes nothing, and reports nothing, when the report cannot be built (too large)", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin });
    h.deps.channels = {
      ...h.deps.channels,
      recipientsFor: () => ({
        allowlist: ["a".repeat(9 * 1024 * 1024)],
        labels: {},
        owners: {},
        pairingRequests: [],
      }),
    };
    await expect(new CloseoutService(h.deps).submitUserMigration()).rejects.toMatchObject({
      code: "CHANNELS_TOO_LARGE",
    });
    expect(h.removeAccountAndWait).not.toHaveBeenCalled();
    expect(h.graphqlFetch).not.toHaveBeenCalled();
  });

  it("a removal failure sends nothing; the next click removes the rest and reports the original snapshot", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin });
    h.removeAccountAndWait.mockRejectedValueOnce(new Error("EBUSY"));
    const service = new CloseoutService(h.deps);

    await expect(service.submitUserMigration()).rejects.toMatchObject({
      code: "RELEASE_FAILED",
      message: "EBUSY",
    });
    expect(h.graphqlFetch).not.toHaveBeenCalled();
    expect(h.status.submittedAt).toBe("");

    await service.submitUserMigration();
    const [input] = submitted(h);
    expect(JSON.parse(input.channelsJson as string).weixin.accounts["w1-im-bot"]).toBeDefined();
    expect(h.rows["openclaw-weixin"]).toEqual([]);
    expect(h.rows.feishu).toEqual([]);
  });

  it("an upload failure after removal retries, then keeps the snapshot so the next click only re-reports", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin, releaseUploadRetryDelaysMs: [1, 1] });
    h.graphqlFetch.mockRejectedValue(new Error("502"));
    const service = new CloseoutService(h.deps);

    await expect(service.submitUserMigration()).rejects.toMatchObject({ code: "UPLOAD_FAILED" });
    expect(h.graphqlFetch).toHaveBeenCalledTimes(3);
    expect(h.removeAccountAndWait).toHaveBeenCalledTimes(2);
    expect(h.status.submittedAt).toBe("");
    expect(h.settings.has(CLOSEOUT_SUBMITTED_SETTING_KEY)).toBe(false);

    // the machine is empty now; a fresh collection would find nothing
    expect(h.rows.feishu).toEqual([]);
    h.graphqlFetch.mockReset();
    h.graphqlFetch.mockResolvedValue({ submitDesktopCloseout: RECEIPT } as never);
    h.deps.now = () => new Date("2026-12-02T12:45:00.000Z"); // a later click must not move the instant

    const result = await service.submitUserMigration();
    expect(h.removeAccountAndWait).toHaveBeenCalledTimes(2);
    const [input] = submitted(h);
    expect(input).toMatchObject({ releasedAt: "2026-12-02T11:30:00.000+00:00" });
    expect(JSON.parse(input.channelsJson as string).feishu.accounts.default).toBeDefined();
    expect(result.receipt).toEqual(RECEIPT);
    expect(h.status.submittedAt).toBe(RECEIPT.submittedAt);
  });

  it("does not retry a report that lost its session: the failure is not transient", async () => {
    let token: string | null = "jwt";
    const h = makeHarness({
      getStateDir: stateDirWithWeixin,
      releaseUploadRetryDelaysMs: [1, 1],
    });
    h.deps.authSession = { graphqlFetch: h.graphqlFetch, getAccessToken: () => token } as never;
    h.removeAccountAndWait.mockImplementation(async () => {
      token = null; // signed out while the accounts were being removed
    });
    await expect(new CloseoutService(h.deps).submitUserMigration()).rejects.toMatchObject({
      code: "NOT_SIGNED_IN",
    });
    expect(h.graphqlFetch).not.toHaveBeenCalled();
  });

  it("serializes a double click: the second waits for the first and neither removes twice", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin });
    const service = new CloseoutService(h.deps);
    const first = service.submitUserMigration();
    const second = service.submitUserMigration();
    await Promise.all([first, second]).catch(() => undefined);
    expect(h.removeAccountAndWait).toHaveBeenCalledTimes(2);
  });
});

describe("buildSubmitInput caps", () => {
  const base: CloseoutSnapshot = {
    channels: {
      weixin: { accounts: {} },
      feishu: { accounts: {} },
      aliases: { accounts: [], recipients: [] },
      recipients: {},
    },
    skipped: { weixin: [], feishu: [] },
    scheduledTasks: { cronJobs: [] },
    files: [],
    filesOverTotalCap: 0,
  };
  const meta = { deviceId: "d", appVersion: "1", reason: "USER_MIGRATION" as const };

  it("names the oversized document before uploading anything", () => {
    const bigChannels = {
      ...base,
      channels: { ...base.channels, aliases: { accounts: [], recipients: [{ channelId: "x", recipientId: "r", label: "a".repeat(8 * 1024 * 1024), isOwner: false }] } },
    };
    expect(() => buildSubmitInput({ snapshot: bigChannels, ...meta })).toThrowError(
      expect.objectContaining({ code: "CHANNELS_TOO_LARGE" }),
    );
    const bigTasks = { ...base, scheduledTasks: { cronJobs: ["a".repeat(4 * 1024 * 1024)] } };
    expect(() => buildSubmitInput({ snapshot: bigTasks, ...meta })).toThrowError(
      expect.objectContaining({ code: "SCHEDULED_TASKS_TOO_LARGE" }),
    );
    expect(() => buildSubmitInput({ snapshot: base, ...meta })).not.toThrow();
  });
});

describe("CloseoutService.handleReleaseCommand", () => {
  it("snapshots first, awaits every removal, then reports with the instant removal finished", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin });
    h.graphqlFetch.mockImplementation(async (query: string) => {
      if (query.includes("SubmitDesktopCloseout")) {
        h.events.push("upload");
        return { submitDesktopCloseout: RECEIPT };
      }
      throw new Error("unexpected");
    });
    // removal finishes later than it starts
    h.removeAccountAndWait.mockImplementation(async (channelId, accountId) => {
      await new Promise((r) => setTimeout(r, 5));
      h.events.push(`removed:${channelId}/${accountId}`);
    });
    const service = new CloseoutService(h.deps);
    service.start();
    await service.handleReleaseCommand(COMMAND);

    expect(h.events).toEqual(["removed:openclaw-weixin/w1-im-bot", "removed:feishu/default", "upload"]);
    const input = (h.graphqlFetch.mock.calls[0]![1] as { input: Record<string, unknown> }).input;
    expect(input).toMatchObject({
      reason: "RELEASE_REQUEST",
      releaseRequestId: "req-1",
      releasedAt: "2026-12-02T11:30:00.000+00:00",
    });
    // the snapshot was taken before removal: it still holds the account
    expect(JSON.parse(input.channelsJson as string).weixin.accounts["w1-im-bot"]).toBeDefined();
    expect(h.status.lastReleasedAt).toBe("2026-12-02T11:30:00.000+00:00");
    expect(h.status.submittedAt).toBe(RECEIPT.submittedAt);
  });

  it("is idempotent: a duplicate requestId, in flight or done, neither re-removes nor re-uploads", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin });
    const service = new CloseoutService(h.deps);
    const first = service.handleReleaseCommand(COMMAND);
    const second = service.handleReleaseCommand(COMMAND);
    await Promise.all([first, second]);
    await service.handleReleaseCommand(COMMAND);
    expect(h.removeAccountAndWait).toHaveBeenCalledTimes(2);
    expect(h.graphqlFetch.mock.calls.filter(([q]) => q.includes("SubmitDesktopCloseout"))).toHaveLength(1);
  });

  it("surfaces a removal failure, and a retry resumes from the original snapshot", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin });
    h.removeAccountAndWait.mockRejectedValueOnce(new Error("EBUSY"));
    const service = new CloseoutService(h.deps);
    await expect(service.handleReleaseCommand(COMMAND)).rejects.toMatchObject({
      code: "RELEASE_FAILED",
      message: "EBUSY",
    });
    expect(h.graphqlFetch).not.toHaveBeenCalled();
    expect(h.status.lastReleasedAt).toBe("");

    await service.handleReleaseCommand(COMMAND);
    const input = (h.graphqlFetch.mock.calls[0]![1] as { input: Record<string, unknown> }).input;
    expect(JSON.parse(input.channelsJson as string).weixin.accounts["w1-im-bot"]).toBeDefined();
    expect(h.status.lastReleasedAt).not.toBe("");
  });

  it("retries a failed report without removing again, then gives up loudly", async () => {
    const h = makeHarness({ getStateDir: stateDirWithWeixin, releaseUploadRetryDelaysMs: [1, 1] });
    h.graphqlFetch.mockRejectedValue(new Error("502"));
    const service = new CloseoutService(h.deps);
    await expect(service.handleReleaseCommand(COMMAND)).rejects.toMatchObject({ code: "UPLOAD_FAILED" });
    expect(h.graphqlFetch).toHaveBeenCalledTimes(3);
    expect(h.removeAccountAndWait).toHaveBeenCalledTimes(2);
    expect(h.status.lastReleasedAt).toBe("");

    h.graphqlFetch.mockReset();
    h.graphqlFetch.mockResolvedValue({ submitDesktopCloseout: RECEIPT } as never);
    await service.handleReleaseCommand(COMMAND); // the redelivered command only re-reports
    expect(h.removeAccountAndWait).toHaveBeenCalledTimes(2);
    expect(h.status.lastReleasedAt).toBe("2026-12-02T11:30:00.000+00:00");
  });
});

describe("selectReleaseTargets", () => {
  const snapshot = {
    channels: {
      weixin: { accounts: { "a-im-bot": {}, "b-im-bot": {} } },
      feishu: { accounts: { default: {}, "feishu-x-1": {} } },
    },
  } as unknown as CloseoutSnapshot;

  it("empty list means every exported WeChat and Feishu account", () => {
    expect(selectReleaseTargets(snapshot, [])).toHaveLength(4);
  });

  it("matches listed ids, accepting the raw WeChat form, and ignores ids this device lacks", () => {
    expect(selectReleaseTargets(snapshot, ["a@im.bot", "feishu-x-1", "nope"])).toEqual([
      { channelId: "openclaw-weixin", accountId: "a-im-bot" },
      { channelId: "feishu", accountId: "feishu-x-1" },
    ]);
  });
});

beforeEach(() => vi.clearAllMocks());
