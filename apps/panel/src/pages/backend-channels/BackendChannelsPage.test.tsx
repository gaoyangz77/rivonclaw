import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../../i18n/index.js";
import type {
  BackendChannelAccount,
  BackendChannelGroup,
  BackendChannelPeer,
  BackendChannelsApi,
  FeishuRegistrationProgress,
  WechatLoginProgress,
} from "../../api/backend-channels.js";
import { BackendChannelsServices } from "./BackendChannelsProvider.js";
import { BackendChannelsPageView } from "./BackendChannelsPage.js";
import { BackendChannelsController } from "./controllers/BackendChannelsController.js";
import { createBackendChannelsStore } from "./store/backend-channels-store.js";
import { entityStore } from "../../store/entity-store.js";
import { featureRefusal, seedPlan, signOut } from "../../../test/plan-notice-fixtures.js";

const toDataURL = vi.hoisted(() => vi.fn(async (text: string) => `data:image/png;base64,${text}`));
vi.mock("qrcode", () => ({ default: { toDataURL } }));

const NOW = "2026-11-28T10:00:00.000Z";

afterEach(() => {
  cleanup();
  toDataURL.mockClear();
});

function account(id: string, platform: "FEISHU" | "WECHAT", overrides: Partial<BackendChannelAccount> = {}): BackendChannelAccount {
  return {
    id,
    platform,
    platformAccountId: platform === "FEISHU" ? `cli_${id}` : `bot-${id}`,
    displayName: null,
    status: "CONNECTED",
    statusMessage: null,
    lastConnectedAt: NOW,
    lastInboundAt: null,
    pausedUntil: null,
    contactPolicy: "APPROVAL",
    loginPeerId: null,
    managerUserId: "owner-1",
    managerName: "Boss",
    createdAt: NOW,
    ...overrides,
  } as BackendChannelAccount;
}

function peer(id: string, accountId: string, overrides: Partial<BackendChannelPeer> = {}): BackendChannelPeer {
  return {
    id,
    channelAccountId: accountId,
    platform: accountId.startsWith("w") ? "WECHAT" : "FEISHU",
    channelAccountName: null,
    peerId: `open-${id}`,
    displayName: null,
    assignedUserId: null,
    assigneeName: null,
    assignedExplicitly: false,
    assignedAt: null,
    status: "PENDING",
    source: "FIRST_MESSAGE",
    requestPreview: "hello, I would like to order",
    requestedAt: NOW,
    decidedAt: null,
    lastInboundAt: null,
    chatSessionId: null,
    ...overrides,
  } as BackendChannelPeer;
}

function groups(feishu: BackendChannelAccount[], wechat: BackendChannelAccount[]): BackendChannelGroup[] {
  return [
    { platform: "FEISHU", accounts: feishu },
    { platform: "WECHAT", accounts: wechat },
  ] as BackendChannelGroup[];
}

const never = <T,>() => new Promise<T>(() => {});

function progress(state: string, extra: Partial<WechatLoginProgress> = {}): WechatLoginProgress {
  return { state, qrcodeUrl: null, message: null, account: null, ...extra } as WechatLoginProgress;
}

function registrationProgress(state: string, extra: Partial<FeishuRegistrationProgress> = {}): FeishuRegistrationProgress {
  return { state, qrcodeUrl: null, message: null, account: null, ...extra } as FeishuRegistrationProgress;
}

type Setup = NonNullable<BackendChannelAccount["feishuSetup"]>;
type SetupItem = Setup["items"][number];

function item(key: string, status: string, extra: Partial<SetupItem> = {}): SetupItem {
  return {
    key,
    status,
    missingScopes: [],
    cardCallbackProblem: null,
    visiblePeople: null,
    visibleDepartments: null,
    visibleGroups: null,
    onlyCreator: null,
    ...extra,
  } as SetupItem;
}

const OK_ITEMS = [
  item("PERMISSIONS", "OK"),
  item("MESSAGE_EVENT", "OK"),
  item("CARD_CALLBACK", "OK"),
  item("PUBLISHED", "OK"),
  item("VISIBILITY", "OK", { onlyCreator: false, visiblePeople: 2, visibleDepartments: 0, visibleGroups: 1 }),
];

/** A Feishu setup check result; `items` replaces the rows of the outcome's default. */
function setupOf(outcome: string, extra: Partial<Setup> = {}): Setup {
  return {
    outcome,
    checkedAt: new Date().toISOString(),
    appName: "TK Copilot 助手",
    versionLabel: "1.0.5",
    errorCode: null,
    errorMessage: null,
    items: OK_ITEMS,
    ...extra,
  } as Setup;
}

const MANUAL_TOGGLE = "Already have a Lark app? Enter its App ID";

/** Open the manual form from the scan view of the Feishu dialog. */
/** The "Assigned to" choice on a contact row: a design-system dropdown, not a native select. */
function assigneeTrigger(peerId: string): HTMLElement {
  return within(screen.getByTestId(`peer-${peerId}`)).getByRole("button", { name: "Assigned to" });
}

async function choose(user: ReturnType<typeof userEvent.setup>, trigger: HTMLElement, option: string) {
  await user.click(trigger);
  await user.click(await screen.findByRole("option", { name: option }));
}

async function openManualForm() {
  await userEvent.click(screen.getByRole("button", { name: "Connect Lark" }));
  const dialog = screen.getByRole("dialog");
  await userEvent.click(within(dialog).getByRole("button", { name: MANUAL_TOGGLE }));
  return dialog;
}

const OWNER = { userId: "owner-1", isOwner: true };

async function mountPage(overrides: Partial<BackendChannelsApi> = {}, viewer: { userId: string; isOwner: boolean } = OWNER) {
  const api: BackendChannelsApi = {
    groups: vi.fn(async () =>
      groups([account("f1", "FEISHU", { displayName: "Shop helper" })], [account("w1", "WECHAT", { loginPeerId: "wx-owner" })]),
    ),
    peers: vi.fn(async (accountId: string) =>
      accountId === "f1"
        ? [peer("p1", "f1"), peer("p2", "f1", { status: "APPROVED", displayName: "Mia", requestPreview: null })]
        : [peer("p3", "w1", { status: "APPROVED", source: "OWNER_SCAN", displayName: "Owner" })],
    ),
    connectFeishu: vi.fn(async () => account("f2", "FEISHU")),
    startFeishuRegistration: vi.fn(async () => ({ loginId: "R1", qrcodeUrl: "https://feishu.example/qr1", expiresAt: NOW })),
    pollFeishuRegistration: vi.fn(() => never<FeishuRegistrationProgress>()),
    startWechatLogin: vi.fn(async () => ({ loginId: "L1", qrcodeUrl: "https://wx.example/qr1", expiresAt: NOW })),
    pollWechatLogin: vi.fn(() => never<WechatLoginProgress>()),
    disconnect: vi.fn(async () => undefined),
    approvePeer: vi.fn(async (id: string) => peer(id, "f1", { status: "APPROVED" })),
    rejectPeer: vi.fn(async (id: string) => peer(id, "f1", { status: "REJECTED" })),
    assignedPeers: vi.fn(async () => []),
    assignees: vi.fn(async () => [
      { id: "sub-1", name: "Lin", email: "lin@example.com" },
      { id: "sub-2", name: null, email: "kai@example.com" },
    ]),
    assignPeer: vi.fn(async (id: string, userId: string | null) =>
      peer(id, "f1", { status: "APPROVED", displayName: "Mia", assignedUserId: userId, assigneeName: userId ? "Lin" : null, assignedExplicitly: true }),
    ),
    renamePeer: vi.fn(async (id: string, name: string | null) => peer(id, "f1", { status: "APPROVED", displayName: name })),
    renameAccount: vi.fn(async (id: string, name: string | null) => account(id, "FEISHU", { displayName: name })),
    checkFeishuSetup: vi.fn(async (id: string) => account(id, "FEISHU", { feishuSetup: setupOf("READY") })),
    ...overrides,
  };
  const store = createBackendChannelsStore();
  const controller = new BackendChannelsController({ store, api, viewer, reportError: () => {}, feishuRegistrationPollIntervalMs: 1 });
  const view = render(
    <BackendChannelsServices store={store} controller={controller}>
      <BackendChannelsPageView />
    </BackendChannelsServices>,
  );
  await act(async () => {
    await controller.start();
  });
  return { api, store, controller, ...view, unmount: () => { controller.stop(); view.unmount(); } };
}

describe("BackendChannelsPage", () => {
  it("lists the accounts grouped by channel, with status, pending contacts and the one-place hint", async () => {
    const { unmount } = await mountPage();
    const feishu = screen.getByTestId("group-FEISHU");
    const wechat = screen.getByTestId("group-WECHAT");
    expect(within(feishu).getByText("Lark")).toBeTruthy();
    expect(within(wechat).getByText("WeChat")).toBeTruthy();

    const card = within(feishu).getByTestId("account-f1");
    expect(within(card).getByText("Shop helper")).toBeTruthy();
    expect(within(card).getByText("Connected")).toBeTruthy();
    expect(within(card).getByText("Waiting for approval")).toBeTruthy();
    expect(within(card).getByTestId("peer-p1").textContent).toContain("hello, I would like to order");
    expect(within(card).getByTestId("peer-p2").textContent).toContain("Mia");
    expect(within(wechat).getByTestId("peer-p3").textContent).toContain("Owner");
    // The decided contact shows no preview; only a pending one needs recognizing.
    expect(within(wechat).queryByText("Waiting for approval")).toBeNull();
    // Desktop is retired: the page no longer asks to disconnect accounts there first.
    expect(screen.queryByText(/desktop app/)).toBeNull();
    // A Feishu account links to its own page in the developer console; a WeChat bot has none.
    const console = within(card).getByTestId("console-f1") as HTMLAnchorElement;
    expect(console.href).toBe("https://open.feishu.cn/app/cli_f1");
    expect(console.target).toBe("_blank");
    expect(within(wechat).queryByText("Manage in the developer console")).toBeNull();
    unmount();
  });

  it("links a Lark account to the Lark developer console", async () => {
    const { unmount } = await mountPage({
      groups: vi.fn(async () => groups([account("l1", "FEISHU", { feishuDomain: "LARK" })], [])),
      peers: vi.fn(async () => []),
    });
    expect((await screen.findByTestId("console-l1") as HTMLAnchorElement).href).toBe("https://open.larksuite.com/app/cli_l1");
    unmount();
  });

  it("explains an open account: everyone is answered, rejecting blocks, and no approval wait is implied", async () => {
    const { unmount } = await mountPage({
      groups: vi.fn(async () =>
        groups([account("f1", "FEISHU", { contactPolicy: "OPEN" })], [account("w1", "WECHAT", { contactPolicy: "APPROVAL" })]),
      ),
    });
    const open = within(screen.getByTestId("account-f1"));
    expect(open.getByTestId("open-policy-f1").textContent).toContain("Anyone who messages this bot receives a reply");
    expect(open.queryByText("Unknown senders don't receive replies until you approve them.")).toBeNull();
    expect(screen.queryByTestId("open-policy-w1")).toBeNull();
    unmount();
  });

  it("keeps the approval hint on an account that needs approval", async () => {
    const { unmount } = await mountPage();
    expect(within(screen.getByTestId("account-f1")).getByText("Unknown senders don't receive replies until you approve them.")).toBeTruthy();
    expect(screen.queryByTestId("open-policy-f1")).toBeNull();
    unmount();
  });

  it("shows an empty line for a channel with no account", async () => {
    const { unmount } = await mountPage({ groups: vi.fn(async () => groups([], [])), peers: vi.fn(async () => []) });
    expect(within(screen.getByTestId("group-FEISHU")).getByText("No Lark app connected yet.")).toBeTruthy();
    expect(within(screen.getByTestId("group-WECHAT")).getByText("No WeChat bot connected yet.")).toBeTruthy();
    unmount();
  });

  it("shows live status problems: failed, paused, and the platform's reason", async () => {
    const { unmount } = await mountPage({
      groups: vi.fn(async () =>
        groups([account("f1", "FEISHU", { status: "FAILED", statusMessage: "app secret refused" })], [
          account("w1", "WECHAT", { status: "PAUSED", pausedUntil: NOW }),
        ]),
      ),
      peers: vi.fn(async () => []),
    });
    expect(screen.getByText("Failed")).toBeTruthy();
    expect(screen.getByText("app secret refused")).toBeTruthy();
    expect(screen.getByText("Paused")).toBeTruthy();
    expect(screen.getByText(/Paused until/)).toBeTruthy();
    unmount();
  });

  it("shows a clear not-available state when the account is not allowed, not a crash", async () => {
    const error = Object.assign(new Error("Channels are not enabled"), {
      errors: [{ message: "Channels are not enabled", extensions: { code: "AGENT_CHANNELS_DISABLED" } }],
    });
    const { unmount } = await mountPage({ groups: vi.fn(async () => { throw error; }) });
    expect(screen.getByText("Channels aren't available for your account yet")).toBeTruthy();
    expect(screen.queryByText("Connect Lark")).toBeNull();
    unmount();
  });

  it("shows another load failure with a retry", async () => {
    const groupsFn = vi.fn<BackendChannelsApi["groups"]>().mockRejectedValueOnce(new Error("network down"));
    groupsFn.mockResolvedValue(groups([], []));
    const { unmount } = await mountPage({ groups: groupsFn, peers: vi.fn(async () => []) });
    expect(screen.getByText("network down")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.getByTestId("group-FEISHU")).toBeTruthy());
    unmount();
  });

  it("validates the Feishu form before asking the Backend, and sends the trimmed values", async () => {
    const { api, unmount } = await mountPage();
    const dialog = await openManualForm();
    // The three console prerequisites are gone: the Backend checks the app after connecting and says what is missing.
    expect(within(dialog).queryByText(/Events & Callbacks/)).toBeNull();
    expect(within(dialog).queryByText(/needs these settings/)).toBeNull();
    expect(within(dialog).getByTestId("feishu-manual-check-note").textContent).toContain("the system checks this app's setup in Lark");
    // The console link follows the chosen platform.
    const consoleLink = within(dialog).getByRole("link", { name: "Open the Lark developer console" }) as HTMLAnchorElement;
    expect(consoleLink.href).toBe("https://open.feishu.cn/app");
    const platform = within(dialog).getByRole("button", { name: "Platform" });
    await choose(userEvent.setup(), platform, "Lark");
    expect(consoleLink.href).toBe("https://open.larksuite.com/app");
    await choose(userEvent.setup(), platform, "Feishu");
    expect(within(dialog).queryByText(/desktop app/)).toBeNull();

    await userEvent.click(within(dialog).getByRole("button", { name: "Connect" }));
    expect(within(dialog).getByText("Enter the App ID")).toBeTruthy();
    await userEvent.type(within(dialog).getByLabelText("App ID"), "abc");
    await userEvent.click(within(dialog).getByRole("button", { name: "Connect" }));
    expect(within(dialog).getByText("App ID must start with cli_")).toBeTruthy();
    await userEvent.clear(within(dialog).getByLabelText("App ID"));
    await userEvent.type(within(dialog).getByLabelText("App ID"), "  cli_0123456789abcdef ");
    await userEvent.click(within(dialog).getByRole("button", { name: "Connect" }));
    expect(within(dialog).getByText("Enter the App Secret")).toBeTruthy();
    expect(api.connectFeishu).not.toHaveBeenCalled();

    await userEvent.type(within(dialog).getByLabelText("App Secret"), "s3cret");
    await userEvent.click(within(dialog).getByRole("button", { name: "Connect" }));
    await waitFor(() =>
      expect(api.connectFeishu).toHaveBeenCalledWith({
        appId: "cli_0123456789abcdef",
        appSecret: "s3cret",
        displayName: null,
        domain: "FEISHU",
      }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    unmount();
  });

  it("keeps the Feishu form open and shows the Backend's refusal", async () => {
    const connectFeishu = vi.fn(async () => {
      throw new Error("Feishu refused the app secret");
    });
    const { unmount } = await mountPage({ connectFeishu });
    const dialog = await openManualForm();
    await userEvent.type(within(dialog).getByLabelText("App ID"), "cli_0123456789abcdef");
    await userEvent.type(within(dialog).getByLabelText("App Secret"), "wrong");
    await userEvent.click(within(dialog).getByRole("button", { name: "Connect" }));
    expect(await within(dialog).findByText("Feishu refused the app secret")).toBeTruthy();
    expect(within(dialog).getByText("Couldn't connect")).toBeTruthy();
    // Still open, and ready for another try.
    expect(within(dialog).getByRole("button", { name: "Connect" })).toBeTruthy();
    unmount();
  });

  describe("Feishu setup check", () => {
    const withSetup = (setup: Setup | null, extra: Partial<BackendChannelAccount> = {}) =>
      vi.fn(async () => groups([account("f1", "FEISHU", { displayName: "Shop helper", feishuSetup: setup, ...extra })], []));

    it("collapses a ready app to one line, with a toggle that shows the rows", async () => {
      const { unmount } = await mountPage({ groups: withSetup(setupOf("READY")), peers: vi.fn(async () => []) });
      const card = within(screen.getByTestId("account-f1"));
      expect(card.getByText("Lark setup")).toBeTruthy();
      expect(card.getByTestId("setup-ready-f1").textContent).toBe("Lark setup is all ready");
      expect(card.queryByTestId("setup-row-f1-PERMISSIONS")).toBeNull();
      expect(card.getByText("Checked just now")).toBeTruthy();

      await userEvent.click(card.getByTestId("setup-toggle-f1"));
      expect(card.getByTestId("setup-row-f1-PERMISSIONS").textContent).toContain("Granted");
      expect(card.getByTestId("setup-row-f1-PUBLISHED").textContent).toContain("Published 1.0.5");
      expect(card.getByTestId("setup-row-f1-VISIBILITY").textContent).toContain("2 people, 1 groups");
      expect(card.queryByTestId("setup-note-f1")).toBeNull();
      await userEvent.click(card.getByTestId("setup-toggle-f1"));
      expect(card.getByTestId("setup-ready-f1")).toBeTruthy();
      unmount();
    });

    it("lists the rows that need a change first, each with its console link and the after-change note", async () => {
      const setup = setupOf("NEEDS_CHANGES", {
        items: [
          item("PERMISSIONS", "OK"),
          item("MESSAGE_EVENT", "OK"),
          item("CARD_CALLBACK", "NEEDS_CHANGE", { cardCallbackProblem: "URL" }),
          item("PUBLISHED", "OK"),
          item("VISIBILITY", "NEEDS_CHANGE"),
        ],
      });
      const { unmount } = await mountPage({ groups: withSetup(setup), peers: vi.fn(async () => []) });
      const card = within(screen.getByTestId("account-f1"));
      expect(card.getByText(/2 to change/)).toBeTruthy();
      const rows = card.getAllByTestId(/^setup-row-f1-/).map((row) => row.getAttribute("data-testid"));
      expect(rows.slice(0, 2)).toEqual(["setup-row-f1-CARD_CALLBACK", "setup-row-f1-VISIBILITY"]);
      const callback = card.getByTestId("setup-row-f1-CARD_CALLBACK");
      expect(callback.textContent).toContain("Buttons won't work: callbacks use a URL");
      expect(callback.textContent).toContain("Callback Configuration");
      const link = card.getByTestId("setup-link-f1-CARD_CALLBACK") as HTMLAnchorElement;
      expect(link.href).toBe("https://open.feishu.cn/app/cli_f1/event?tab=callback");
      expect(link.target).toBe("_blank");
      expect(link.textContent).toBe("Change callback");
      expect((card.getByTestId("setup-link-f1-VISIBILITY") as HTMLAnchorElement).href).toBe("https://open.feishu.cn/app/cli_f1/version");
      // A row that is fine has no link.
      expect(card.queryByTestId("setup-link-f1-PERMISSIONS")).toBeNull();
      expect(card.getByTestId("setup-note-f1").textContent).toBe("After you change it and publish a new version in Lark, press “Check again”.");
      unmount();
    });

    it("lists the missing scopes and links a Lark app to the Lark console", async () => {
      const setup = setupOf("NEEDS_CHANGES", {
        items: [item("PERMISSIONS", "NEEDS_CHANGE", { missingScopes: ["im:resource", "im:message:send_as_bot"] }), ...OK_ITEMS.slice(1)],
      });
      const { unmount } = await mountPage({ groups: withSetup(setup, { feishuDomain: "LARK" }), peers: vi.fn(async () => []) });
      const row = screen.getByTestId("setup-row-f1-PERMISSIONS");
      expect(row.textContent).toContain("Missing “im:resource, im:message:send_as_bot”");
      expect((screen.getByTestId("setup-link-f1-PERMISSIONS") as HTMLAnchorElement).href).toBe("https://open.larksuite.com/app/cli_f1/auth");
      unmount();
    });

    it("shows a creator-only range as a notice that is not a change", async () => {
      const setup = setupOf("READY", {
        items: [...OK_ITEMS.slice(0, 4), item("VISIBILITY", "NOTICE", { onlyCreator: true, visiblePeople: 1, visibleDepartments: 0, visibleGroups: 0 })],
      });
      const { unmount } = await mountPage({ groups: withSetup(setup), peers: vi.fn(async () => []) });
      const card = within(screen.getByTestId("account-f1"));
      expect(card.getByText(/1 to review/)).toBeTruthy();
      expect(card.queryByTestId("setup-ready-f1")).toBeNull();
      expect(card.getByTestId("setup-row-f1-VISIBILITY").textContent).toContain("Only the creator");
      expect((card.getByTestId("setup-link-f1-VISIBILITY") as HTMLAnchorElement).textContent).toBe("Add colleagues");
      expect(card.queryByTestId("setup-note-f1")).toBeNull();
      unmount();
    });

    it("shows a blocked check as the one permission to open, the rest not checked", async () => {
      const setup = setupOf("BLOCKED", {
        versionLabel: null,
        errorCode: 99991672,
        errorMessage: "Access denied",
        items: [
          item("PERMISSIONS", "NOT_CHECKED"),
          item("MESSAGE_EVENT", "NOT_CHECKED"),
          item("CARD_CALLBACK", "NOT_CHECKED"),
          item("PUBLISHED", "NOT_CHECKED"),
          item("VISIBILITY", "NOT_CHECKED"),
          item("SELF_MANAGE_PERMISSION", "NEEDS_CHANGE"),
        ],
      });
      const { unmount } = await mountPage({ groups: withSetup(setup), peers: vi.fn(async () => []) });
      const card = within(screen.getByTestId("account-f1"));
      const rows = card.getAllByTestId(/^setup-row-f1-/);
      expect(rows[0].getAttribute("data-testid")).toBe("setup-row-f1-SELF_MANAGE_PERMISSION");
      expect(rows[0].textContent).toContain("Missing the “Manage app resources” permission");
      expect(rows[0].textContent).toContain("application:application:self_manage");
      expect((card.getByTestId("setup-link-f1-SELF_MANAGE_PERMISSION") as HTMLAnchorElement).href).toBe("https://open.feishu.cn/app/cli_f1/auth");
      expect(card.getByTestId("setup-row-f1-PERMISSIONS").textContent).toContain("Not checked");
      expect(card.queryByTestId("setup-link-f1-PERMISSIONS")).toBeNull();
      unmount();
    });

    it("shows what Feishu said when the check itself failed, with the button to retry", async () => {
      const setup = setupOf("FAILED", { items: [], errorMessage: "Feishu get application failed (500, code 20001): internal" });
      const { unmount } = await mountPage({ groups: withSetup(setup), peers: vi.fn(async () => []) });
      expect(screen.getByTestId("setup-error-f1").textContent).toContain("code 20001");
      expect(screen.getByTestId("setup-recheck-f1")).toBeTruthy();
      unmount();
    });

    it("never checked: one line and a Check button that calls the Backend, then shows the result", async () => {
      const checkFeishuSetup = vi.fn(async (id: string) => account(id, "FEISHU", { displayName: "Shop helper", feishuSetup: setupOf("READY") }));
      const { unmount } = await mountPage({ groups: withSetup(null), peers: vi.fn(async () => []), checkFeishuSetup });
      const card = within(screen.getByTestId("account-f1"));
      expect(card.getByTestId("setup-never-f1").textContent).toBe("This app's Lark setup hasn't been checked yet");
      await userEvent.click(card.getByTestId("setup-check-f1"));
      expect(checkFeishuSetup).toHaveBeenCalledWith("f1");
      await waitFor(() => expect(card.getByTestId("setup-ready-f1")).toBeTruthy());
      expect(card.queryByTestId("setup-never-f1")).toBeNull();
      unmount();
    });

    it("Check again calls the Backend, disables the button while it runs and shows the new result", async () => {
      let finish!: (value: BackendChannelAccount) => void;
      const checkFeishuSetup = vi.fn(() => new Promise<BackendChannelAccount>((resolve) => (finish = resolve)));
      const stale = setupOf("NEEDS_CHANGES", { items: [item("PUBLISHED", "NEEDS_CHANGE")] });
      const { unmount } = await mountPage({ groups: withSetup(stale), peers: vi.fn(async () => []), checkFeishuSetup });
      const card = within(screen.getByTestId("account-f1"));
      expect(card.getByTestId("setup-row-f1-PUBLISHED").textContent).toContain("Not published yet");
      await userEvent.click(card.getByTestId("setup-recheck-f1"));
      expect(checkFeishuSetup).toHaveBeenCalledWith("f1");
      expect((card.getByTestId("setup-recheck-f1") as HTMLButtonElement).disabled).toBe(true);
      await act(async () => {
        finish(account("f1", "FEISHU", { displayName: "Shop helper", feishuSetup: setupOf("READY") }));
      });
      await waitFor(() => expect(card.getByTestId("setup-ready-f1")).toBeTruthy());
      expect((card.getByTestId("setup-recheck-f1") as HTMLButtonElement).disabled).toBe(false);
      unmount();
    });

    it("names a bot without a name after the Feishu app name, and never writes the name back", async () => {
      const renameAccount = vi.fn();
      const { unmount } = await mountPage({
        groups: vi.fn(async () => groups([account("f1", "FEISHU", { displayName: null, feishuSetup: setupOf("READY") })], [])),
        peers: vi.fn(async () => []),
        renameAccount,
      });
      expect(within(screen.getByTestId("account-f1")).getByText("TK Copilot 助手")).toBeTruthy();
      expect(renameAccount).not.toHaveBeenCalled();
      unmount();
    });

    it("has no Feishu setup on a WeChat account", async () => {
      const { unmount } = await mountPage();
      expect(within(screen.getByTestId("account-w1")).queryByText("Lark setup")).toBeNull();
      unmount();
    });
  });

  describe("Feishu scan", () => {
    it("opens on the QR code of a new registration, keeps polling while it waits, and shows a refreshed code", async () => {
      const pollFeishuRegistration = vi.fn<BackendChannelsApi["pollFeishuRegistration"]>();
      pollFeishuRegistration.mockImplementation(() => never<FeishuRegistrationProgress>());
      pollFeishuRegistration
        .mockResolvedValueOnce(registrationProgress("WAITING"))
        .mockResolvedValueOnce(registrationProgress("WAITING", { qrcodeUrl: "https://feishu.example/qr2" }));
      const { api, unmount } = await mountPage({ pollFeishuRegistration });
      await userEvent.click(screen.getByRole("button", { name: "Connect Lark" }));
      const dialog = await screen.findByRole("dialog");

      expect(api.startFeishuRegistration).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(toDataURL).toHaveBeenCalledWith("https://feishu.example/qr1", expect.anything()));
      await waitFor(() => expect(toDataURL).toHaveBeenCalledWith("https://feishu.example/qr2", expect.anything()));
      // Waiting did not end the loop: it read again after each WAITING.
      await waitFor(() => expect(pollFeishuRegistration.mock.calls.length).toBeGreaterThanOrEqual(3));
      expect(pollFeishuRegistration).toHaveBeenCalledWith("R1");
      expect(within(dialog).getByText("Scan with Lark to create a bot automatically")).toBeTruthy();
      expect(within(dialog).getByText(/Waiting for the scan/)).toBeTruthy();
      const link = within(dialog).getByRole("link", { name: "Open on this computer" });
      expect(link.getAttribute("href")).toBe("https://feishu.example/qr2");
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
      expect(within(dialog).queryByText(/desktop app/)).toBeNull();
      expect(within(dialog).queryByLabelText("App ID")).toBeNull();
      unmount();
    });

    it("closes and reloads the accounts when the registration is confirmed", async () => {
      const pollFeishuRegistration = vi.fn<BackendChannelsApi["pollFeishuRegistration"]>();
      pollFeishuRegistration.mockResolvedValueOnce(registrationProgress("CONFIRMED", { account: account("f2", "FEISHU") }));
      const { api, unmount } = await mountPage({ pollFeishuRegistration });
      const before = (api.groups as ReturnType<typeof vi.fn>).mock.calls.length;
      await userEvent.click(screen.getByRole("button", { name: "Connect Lark" }));
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      expect((api.groups as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(before);
      unmount();
    });

    it("offers a new code when the registration fails or expires, and starts a fresh one", async () => {
      const startFeishuRegistration = vi
        .fn()
        .mockResolvedValueOnce({ loginId: "R1", qrcodeUrl: "https://feishu.example/qr1", expiresAt: NOW })
        .mockResolvedValueOnce({ loginId: "R2", qrcodeUrl: "https://feishu.example/qr3", expiresAt: NOW });
      const pollFeishuRegistration = vi.fn<BackendChannelsApi["pollFeishuRegistration"]>();
      pollFeishuRegistration.mockImplementation(() => never<FeishuRegistrationProgress>());
      pollFeishuRegistration.mockResolvedValueOnce(registrationProgress("FAILED", { message: "Feishu declined" }));
      const { unmount } = await mountPage({ startFeishuRegistration, pollFeishuRegistration });
      await userEvent.click(screen.getByRole("button", { name: "Connect Lark" }));
      const dialog = await screen.findByRole("dialog");
      expect(await within(dialog).findByText("Couldn't create the bot.")).toBeTruthy();
      // The Backend's message is English for the logs; the dialog says it in the page's language.
      expect(within(dialog).getByText("It may have been cancelled in Feishu. Get a new QR code and scan again.")).toBeTruthy();
      expect(within(dialog).queryByText("Feishu declined")).toBeNull();
      await userEvent.click(within(dialog).getByRole("button", { name: "Get a new QR code" }));
      await waitFor(() => expect(toDataURL).toHaveBeenCalledWith("https://feishu.example/qr3", expect.anything()));
      expect(startFeishuRegistration).toHaveBeenCalledTimes(2);
      expect(pollFeishuRegistration).toHaveBeenLastCalledWith("R2");
      unmount();
    });

    it("says the code expired", async () => {
      const pollFeishuRegistration = vi.fn<BackendChannelsApi["pollFeishuRegistration"]>();
      pollFeishuRegistration.mockResolvedValueOnce(registrationProgress("EXPIRED"));
      const { unmount } = await mountPage({ pollFeishuRegistration });
      await userEvent.click(screen.getByRole("button", { name: "Connect Lark" }));
      expect(await within(await screen.findByRole("dialog")).findByText("The QR code expired.")).toBeTruthy();
      unmount();
    });

    it("stops polling when the person switches to the manual form, and starts a fresh registration when they switch back", async () => {
      const pollFeishuRegistration = vi.fn<BackendChannelsApi["pollFeishuRegistration"]>();
      pollFeishuRegistration.mockResolvedValue(registrationProgress("WAITING"));
      const { api, unmount } = await mountPage({ pollFeishuRegistration });
      await userEvent.click(screen.getByRole("button", { name: "Connect Lark" }));
      const dialog = await screen.findByRole("dialog");
      await waitFor(() => expect(pollFeishuRegistration.mock.calls.length).toBeGreaterThanOrEqual(2));

      await userEvent.click(within(dialog).getByRole("button", { name: MANUAL_TOGGLE }));
      expect(within(dialog).getByLabelText("App ID")).toBeTruthy();
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
      });
      const settled = pollFeishuRegistration.mock.calls.length;
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 30));
      });
      expect(pollFeishuRegistration.mock.calls.length).toBe(settled);
      expect(api.startFeishuRegistration).toHaveBeenCalledTimes(1);

      await userEvent.click(within(dialog).getByRole("button", { name: "Back to scanning (recommended)" }));
      await waitFor(() => expect(api.startFeishuRegistration).toHaveBeenCalledTimes(2));
      unmount();
    });

    it("stops polling when the dialog closes", async () => {
      const pollFeishuRegistration = vi.fn<BackendChannelsApi["pollFeishuRegistration"]>();
      pollFeishuRegistration.mockResolvedValue(registrationProgress("WAITING"));
      const { unmount } = await mountPage({ pollFeishuRegistration });
      await userEvent.click(screen.getByRole("button", { name: "Connect Lark" }));
      const dialog = await screen.findByRole("dialog");
      await waitFor(() => expect(pollFeishuRegistration.mock.calls.length).toBeGreaterThanOrEqual(2));
      await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
      });
      const settled = pollFeishuRegistration.mock.calls.length;
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 30));
      });
      expect(pollFeishuRegistration.mock.calls.length).toBe(settled);
      unmount();
    });
  });

  it("follows the WeChat login: QR, a refreshed QR, scanned, verify code, confirmed, list reloaded", async () => {
    const pollWechatLogin = vi.fn<BackendChannelsApi["pollWechatLogin"]>();
    pollWechatLogin.mockImplementation(() => never<WechatLoginProgress>());
    pollWechatLogin
      .mockResolvedValueOnce(progress("WAITING", { qrcodeUrl: "https://wx.example/qr2" }))
      .mockResolvedValueOnce(progress("SCANNED"))
      .mockResolvedValueOnce(progress("NEEDS_VERIFY_CODE", { message: "Enter the number shown on the phone" }))
      .mockResolvedValueOnce(progress("CONFIRMED", { account: account("w2", "WECHAT") }));

    const { api, unmount } = await mountPage({ pollWechatLogin });
    await userEvent.click(screen.getByRole("button", { name: "Connect WeChat" }));
    const dialog = await screen.findByRole("dialog");

    // The first code, then the code WeChat refreshed it to.
    await waitFor(() => expect(toDataURL).toHaveBeenCalledWith("https://wx.example/qr1", expect.anything()));
    await waitFor(() => expect(toDataURL).toHaveBeenCalledWith("https://wx.example/qr2", expect.anything()));
    expect(within(dialog).queryByText(/desktop app/)).toBeNull();

    const input = await within(dialog).findByLabelText("Code on your phone");
    expect(within(dialog).getByText("Enter the number shown on the phone")).toBeTruthy();
    await userEvent.type(input, "4821");
    await userEvent.click(within(dialog).getByRole("button", { name: "Continue" }));

    expect(await within(dialog).findByText("Connected. The bot is ready.")).toBeTruthy();
    const calls = pollWechatLogin.mock.calls;
    expect(calls[0]).toEqual(["L1", null]);
    expect(calls[calls.length - 1]).toEqual(["L1", "4821"]);
    // The account list was reloaded after the login was confirmed.
    expect((api.groups as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThanOrEqual(2);
    unmount();
  });

  it("offers a new code when the WeChat login expires or fails", async () => {
    const startWechatLogin = vi
      .fn()
      .mockResolvedValueOnce({ loginId: "L1", qrcodeUrl: "https://wx.example/qr1", expiresAt: NOW })
      .mockResolvedValueOnce({ loginId: "L2", qrcodeUrl: "https://wx.example/qr3", expiresAt: NOW });
    const pollWechatLogin = vi.fn<BackendChannelsApi["pollWechatLogin"]>();
    pollWechatLogin.mockImplementation(() => never<WechatLoginProgress>());
    pollWechatLogin.mockResolvedValueOnce(progress("EXPIRED"));

    const { unmount } = await mountPage({ startWechatLogin, pollWechatLogin });
    await userEvent.click(screen.getByRole("button", { name: "Connect WeChat" }));
    const dialog = await screen.findByRole("dialog");
    expect(await within(dialog).findByText("The QR code expired. Request a new one.")).toBeTruthy();
    await userEvent.click(within(dialog).getByRole("button", { name: "Get a new code" }));
    await waitFor(() => expect(toDataURL).toHaveBeenCalledWith("https://wx.example/qr3", expect.anything()));
    expect(startWechatLogin).toHaveBeenCalledTimes(2);
    unmount();
  });

  it("shows why a WeChat login failed", async () => {
    const pollWechatLogin = vi.fn<BackendChannelsApi["pollWechatLogin"]>();
    pollWechatLogin.mockImplementation(() => never<WechatLoginProgress>());
    pollWechatLogin.mockResolvedValueOnce(progress("FAILED", { message: "The phone refused the login" }));
    const { unmount } = await mountPage({ pollWechatLogin });
    await userEvent.click(screen.getByRole("button", { name: "Connect WeChat" }));
    expect(await screen.findByText("The phone refused the login")).toBeTruthy();
    unmount();
  });

  it("approves a pending contact and rejects another, updating the row", async () => {
    const { api, unmount } = await mountPage({
      peers: vi.fn(async (accountId: string) =>
        accountId === "f1" ? [peer("p1", "f1"), peer("p2", "f1", { requestPreview: "second person" })] : [],
      ),
    });
    const first = screen.getByTestId("peer-p1");
    await userEvent.click(within(first).getByRole("button", { name: "Approve" }));
    await waitFor(() => expect(api.approvePeer).toHaveBeenCalledWith("p1"));
    await waitFor(() => expect(within(screen.getByTestId("peer-p1")).getByText("Approved")).toBeTruthy());

    await userEvent.click(within(screen.getByTestId("peer-p2")).getByRole("button", { name: "Reject" }));
    await waitFor(() => expect(api.rejectPeer).toHaveBeenCalledWith("p2"));
    await waitFor(() => expect(within(screen.getByTestId("peer-p2")).getByText("Rejected")).toBeTruthy());
    unmount();
  });

  it("shows a failed decision without losing the list", async () => {
    const { unmount } = await mountPage({ approvePeer: vi.fn(async () => { throw new Error("peer is gone"); }) });
    await userEvent.click(within(screen.getByTestId("peer-p1")).getByRole("button", { name: "Approve" }));
    expect(await screen.findByText("peer is gone")).toBeTruthy();
    expect(screen.getByTestId("peer-p1")).toBeTruthy();
    unmount();
  });

  it("disconnects an account only after confirmation, then reloads the list", async () => {
    const { api, unmount } = await mountPage();
    const card = screen.getByTestId("account-f1");
    await userEvent.click(within(card).getByRole("button", { name: "Disconnect" }));
    const confirm = screen.getByRole("dialog");
    expect(api.disconnect).not.toHaveBeenCalled();
    await userEvent.click(within(confirm).getByRole("button", { name: "Disconnect" }));
    await waitFor(() => expect(api.disconnect).toHaveBeenCalledWith("f1"));
    await waitFor(() => expect((api.groups as ReturnType<typeof vi.fn>).mock.calls.length).toBe(2));
    unmount();
  });
  describe("who is who", () => {
    it("lets the owner rename an account and a contact, updating what is shown", async () => {
      const user = userEvent.setup();
      const { api, unmount } = await mountPage();
      const card = within(screen.getByTestId("account-f1"));
      await user.click(card.getByRole("button", { name: /Rename: Shop helper/ }));
      const field = card.getByLabelText("Account name");
      await user.clear(field);
      await user.type(field, "Front desk");
      await user.click(card.getByRole("button", { name: "Save" }));
      expect(api.renameAccount).toHaveBeenCalledWith("f1", "Front desk");
      await waitFor(() => expect(card.getByText("Front desk")).toBeTruthy());

      const row = within(screen.getByTestId("peer-p2"));
      await user.click(row.getByRole("button", { name: /Rename: Mia/ }));
      const contactField = row.getByLabelText("Contact name");
      await user.clear(contactField);
      await user.type(contactField, "Mia Chen");
      await user.click(row.getByRole("button", { name: "Save" }));
      expect(api.renamePeer).toHaveBeenCalledWith("p2", "Mia Chen");
      unmount();
    });

    it("clears a name when it is saved blank", async () => {
      const user = userEvent.setup();
      const { api, unmount } = await mountPage();
      const row = within(screen.getByTestId("peer-p2"));
      await user.click(row.getByRole("button", { name: /Rename: Mia/ }));
      await user.clear(row.getByLabelText("Contact name"));
      await user.click(row.getByRole("button", { name: "Save" }));
      expect(api.renamePeer).toHaveBeenCalledWith("p2", null);
      unmount();
    });

    it("assigns a Feishu contact only after the owner confirms that a new chat starts", async () => {
      const user = userEvent.setup();
      const { api, store, unmount } = await mountPage();
      const trigger = assigneeTrigger("p2");
      expect(trigger.textContent).toBe("Unassigned");
      // An unassigned contact's hint says what the AI cannot do for it.
      expect(screen.getAllByText(/can only read stores, products, stock and store data/).length).toBeGreaterThan(0);
      await user.click(trigger);
      expect(screen.getByRole("option", { name: "Main account (you)" })).toBeTruthy();
      expect(screen.getByRole("option", { name: "kai@example.com" })).toBeTruthy();
      await user.click(screen.getByRole("option", { name: "Lin" }));
      expect(api.assignPeer).not.toHaveBeenCalled();
      expect(screen.getByText(/A new chat will start for this contact/)).toBeTruthy();
      expect(screen.getByText(/From the next message, the AI replies with Lin's permissions/)).toBeTruthy();
      await user.click(screen.getByRole("button", { name: "Assign" }));
      expect(api.assignPeer).toHaveBeenCalledWith("p2", "sub-1");
      await waitFor(() => expect(store.groups[0].accounts[0].peers.find((p) => p.id === "p2")?.assigneeName).toBe("Lin"));
      unmount();
    });

    it("does nothing when the owner cancels the confirmation", async () => {
      const user = userEvent.setup();
      const { api, unmount } = await mountPage();
      await choose(user, assigneeTrigger("p2"), "Lin");
      await user.click(screen.getByRole("button", { name: "Cancel" }));
      expect(api.assignPeer).not.toHaveBeenCalled();
      expect(assigneeTrigger("p2").textContent).toBe("Unassigned");
      unmount();
    });

    it("clears an assignment on a Feishu contact", async () => {
      const user = userEvent.setup();
      const { api, unmount } = await mountPage({
        peers: vi.fn(async (accountId: string) =>
          accountId === "f1" ? [peer("p2", "f1", { status: "APPROVED", assignedUserId: "sub-1", assigneeName: "Lin", assignedExplicitly: true })] : [],
        ),
      });
      // An assigned contact's hint names whose permissions the AI uses.
      expect(screen.getByText("The AI answers this contact with Lin's permissions.")).toBeTruthy();
      await choose(user, assigneeTrigger("p2"), "Unassigned");
      expect(screen.getByText(/will be unassigned\. The AI still replies, but can only read/)).toBeTruthy();
      await user.click(screen.getByRole("button", { name: "Assign" }));
      expect(api.assignPeer).toHaveBeenCalledWith("p2", null);
      unmount();
    });

    it("tells the owner that assigning a WeChat contact also changes the bot's manager, and reloads the accounts", async () => {
      const user = userEvent.setup();
      const { api, unmount } = await mountPage({
        peers: vi.fn(async (accountId: string) =>
          accountId === "w1"
            ? [peer("p3", "w1", { status: "APPROVED", source: "OWNER_SCAN", assignedUserId: "owner-1", assigneeName: "Boss" })]
            : [],
        ),
        assignPeer: vi.fn(async (id: string, userId: string | null) =>
          peer(id, "w1", { status: "APPROVED", assignedUserId: userId, assigneeName: "Lin", assignedExplicitly: true }),
        ),
      });
      const wechat = within(screen.getByTestId("account-w1"));
      expect(wechat.getByText(/also makes that person the bot's manager/)).toBeTruthy();
      // A WeChat contact can be left unassigned too (owner, 2026-12-01).
      await user.click(assigneeTrigger("p3"));
      expect(screen.getByRole("option", { name: "Unassigned" })).toBeTruthy();
      await user.click(screen.getByRole("option", { name: "Lin" }));
      expect(screen.getByText(/Lin will also manage this WeChat bot/)).toBeTruthy();
      const before = (api.groups as ReturnType<typeof vi.fn>).mock.calls.length;
      await user.click(screen.getByRole("button", { name: "Assign" }));
      await waitFor(() => expect((api.groups as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(before));
      expect(api.assignPeer).toHaveBeenCalledWith("p3", "sub-1");
      unmount();
    });

    it("shows a refused assignment without losing the list", async () => {
      const user = userEvent.setup();
      const { unmount } = await mountPage({
        assignPeer: vi.fn(async () => {
          throw new Error("Only the owner can assign");
        }),
      });
      await choose(user, assigneeTrigger("p2"), "Lin");
      await user.click(screen.getByRole("button", { name: "Assign" }));
      await waitFor(() => expect(screen.getByText("Only the owner can assign")).toBeTruthy());
      expect(screen.getByTestId("peer-p2")).toBeTruthy();
      unmount();
    });

    it("shows a member only what is assigned to them, read-only, with the account it writes to", async () => {
      const assigned = [
        peer("p9", "f9", {
          status: "APPROVED",
          displayName: "Ana",
          platform: "FEISHU",
          channelAccountName: "Sales bot",
          assignedUserId: "sub-1",
          assigneeName: "Lin",
          assignedExplicitly: true,
        }),
      ];
      const { api, unmount } = await mountPage(
        {
          groups: vi.fn(async () => groups([], [])),
          assignedPeers: vi.fn(async () => assigned),
        },
        { userId: "sub-1", isOwner: false },
      );
      const mine = within(screen.getByTestId("assigned-to-me"));
      const row = within(mine.getByTestId("peer-p9"));
      expect(row.getByText("Ana")).toBeTruthy();
      expect(mine.getByTestId("peer-p9").textContent).toContain("Sales bot");
      expect(screen.getByTestId("assignee-text-p9").textContent).toBe("Assigned to Lin");
      expect(row.queryByRole("button")).toBeNull();
      expect(within(screen.getByTestId("peer-p9")).queryByRole("button", { name: "Assigned to" })).toBeNull();
      expect(api.assignees).not.toHaveBeenCalled();
      unmount();
    });

    it("shows a member an empty note when nothing is assigned, and does not list contacts twice", async () => {
      const { unmount } = await mountPage(
        {
          groups: vi.fn(async () => groups([account("f1", "FEISHU", { managerUserId: "sub-1" })], [])),
          peers: vi.fn(async () => [peer("p2", "f1", { status: "APPROVED", assignedUserId: "sub-1", assigneeName: "Lin", assignedExplicitly: true })]),
          assignedPeers: vi.fn(async () => [
            peer("p2", "f1", { status: "APPROVED", assignedUserId: "sub-1", assigneeName: "Lin", assignedExplicitly: true }),
          ]),
        },
        { userId: "sub-1", isOwner: false },
      );
      expect(screen.getAllByTestId("peer-p2")).toHaveLength(1);
      expect(within(screen.getByTestId("assigned-to-me")).getByText("No contacts are assigned to you yet.")).toBeTruthy();
      // The member manages this account, so renaming is offered; assigning is not.
      expect(within(screen.getByTestId("account-f1")).getAllByRole("button", { name: /Rename/ }).length).toBeGreaterThan(0);
      expect(screen.queryByRole("button", { name: "Assigned to" })).toBeNull();
      unmount();
    });
  });

  describe("plan notices (ADR-136)", () => {
    afterEach(() => signOut(entityStore));

    it("changes nothing while credit plans are off", async () => {
      seedPlan(entityStore, { enabled: false, group: "STARTER", catalog: true });
      const { unmount } = await mountPage();
      expect(screen.queryByText("Connect Lark: Not included in your plan")).toBeNull();
      expect((screen.getByRole("button", { name: "Connect Lark" }) as HTMLButtonElement).disabled).toBe(false);
      unmount();
    });

    it("tells a plan without the Feishu feature and offers no connect", async () => {
      seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
      const { unmount } = await mountPage();
      expect(screen.getByText("Connect Lark: Not included in your plan")).toBeTruthy();
      expect(screen.getByText("Starter doesn't include this feature. Upgrade to Professional or higher to unlock it.")).toBeTruthy();
      expect(screen.getByRole("button", { name: "View plans" })).toBeTruthy();
      expect((screen.getByRole("button", { name: "Connect Lark" }) as HTMLButtonElement).disabled).toBe(true);
      // WeChat is another feature: still offered.
      expect((screen.getByRole("button", { name: "Connect WeChat" }) as HTMLButtonElement).disabled).toBe(false);
      unmount();
    });

    it("shows a scan the plan refused as the plan notice", async () => {
      seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", catalog: true });
      const startFeishuRegistration = vi.fn(async () => {
        throw featureRefusal("FEISHU_CONNECTION", "STARTER", "PROFESSIONAL");
      });
      const { unmount } = await mountPage({ startFeishuRegistration });
      await userEvent.click(screen.getByRole("button", { name: "Connect Lark" }));
      const dialog = await screen.findByRole("dialog");
      expect(
        await within(dialog).findByText("Starter doesn't include this feature. Upgrade to Professional or higher to unlock it."),
      ).toBeTruthy();
      expect(within(dialog).queryByText("Couldn't get a QR code")).toBeNull();
      unmount();
    });

    it("shows a connect the plan refused as the plan notice in the open form", async () => {
      seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", catalog: true });
      const connectFeishu = vi.fn(async () => {
        throw featureRefusal("FEISHU_CONNECTION", "STARTER", "PROFESSIONAL");
      });
      const { unmount } = await mountPage({ connectFeishu });
      const dialog = await openManualForm();
      await userEvent.type(within(dialog).getByLabelText("App ID"), "cli_0123456789abcdef");
      await userEvent.type(within(dialog).getByLabelText("App Secret"), "s3cret");
      await userEvent.click(within(dialog).getByRole("button", { name: "Connect" }));
      expect(
        await within(dialog).findByText("Starter doesn't include this feature. Upgrade to Professional or higher to unlock it."),
      ).toBeTruthy();
      expect(within(dialog).queryByText("Couldn't connect")).toBeNull();
      unmount();
    });
  });
});
