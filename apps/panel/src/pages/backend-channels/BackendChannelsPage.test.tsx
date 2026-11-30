import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../../i18n/index.js";
import type {
  BackendChannelAccount,
  BackendChannelGroup,
  BackendChannelPeer,
  BackendChannelsApi,
  WechatLoginProgress,
} from "../../api/backend-channels.js";
import { BackendChannelsServices } from "./BackendChannelsProvider.js";
import { BackendChannelsPageView } from "./BackendChannelsPage.js";
import { BackendChannelsController } from "./controllers/BackendChannelsController.js";
import { createBackendChannelsStore } from "./store/backend-channels-store.js";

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
    createdAt: NOW,
    ...overrides,
  } as BackendChannelAccount;
}

function peer(id: string, accountId: string, overrides: Partial<BackendChannelPeer> = {}): BackendChannelPeer {
  return {
    id,
    channelAccountId: accountId,
    peerId: `open-${id}`,
    displayName: null,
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

async function mountPage(overrides: Partial<BackendChannelsApi> = {}) {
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
    startWechatLogin: vi.fn(async () => ({ loginId: "L1", qrcodeUrl: "https://wx.example/qr1", expiresAt: NOW })),
    pollWechatLogin: vi.fn(() => never<WechatLoginProgress>()),
    disconnect: vi.fn(async () => undefined),
    approvePeer: vi.fn(async (id: string) => peer(id, "f1", { status: "APPROVED" })),
    rejectPeer: vi.fn(async (id: string) => peer(id, "f1", { status: "REJECTED" })),
    ...overrides,
  };
  const store = createBackendChannelsStore();
  const controller = new BackendChannelsController({ store, api, reportError: () => {} });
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
    expect(within(feishu).getByText("Feishu")).toBeTruthy();
    expect(within(wechat).getByText("WeChat")).toBeTruthy();

    const card = within(feishu).getByTestId("account-f1");
    expect(within(card).getByText("Shop helper")).toBeTruthy();
    expect(within(card).getByText("Connected")).toBeTruthy();
    expect(within(card).getByText("Waiting for your approval")).toBeTruthy();
    expect(within(card).getByTestId("peer-p1").textContent).toContain("hello, I would like to order");
    expect(within(card).getByTestId("peer-p2").textContent).toContain("Mia");
    expect(within(wechat).getByTestId("peer-p3").textContent).toContain("Owner");
    // The decided contact shows no preview; only a pending one needs recognizing.
    expect(within(wechat).queryByText("Waiting for your approval")).toBeNull();
    expect(screen.getAllByText(/Disconnect an account on the desktop app/).length).toBeGreaterThan(0);
    unmount();
  });

  it("explains an open account: everyone is answered, rejecting blocks, and no approval wait is implied", async () => {
    const { unmount } = await mountPage({
      groups: vi.fn(async () =>
        groups([account("f1", "FEISHU", { contactPolicy: "OPEN" })], [account("w1", "WECHAT", { contactPolicy: "APPROVAL" })]),
      ),
    });
    const open = within(screen.getByTestId("account-f1"));
    expect(open.getByTestId("open-policy-f1").textContent).toContain("Everyone who can message this bot gets a reply");
    expect(open.queryByText("Unknown senders get no reply until you approve them.")).toBeNull();
    expect(screen.queryByTestId("open-policy-w1")).toBeNull();
    unmount();
  });

  it("keeps the approval hint on an account that needs approval", async () => {
    const { unmount } = await mountPage();
    expect(within(screen.getByTestId("account-f1")).getByText("Unknown senders get no reply until you approve them.")).toBeTruthy();
    expect(screen.queryByTestId("open-policy-f1")).toBeNull();
    unmount();
  });

  it("shows an empty line for a channel with no account", async () => {
    const { unmount } = await mountPage({ groups: vi.fn(async () => groups([], [])), peers: vi.fn(async () => []) });
    expect(within(screen.getByTestId("group-FEISHU")).getByText("No Feishu app connected yet.")).toBeTruthy();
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
    expect(screen.getByText("Channels are not available for your account yet")).toBeTruthy();
    expect(screen.queryByText("Connect Feishu")).toBeNull();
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
    await userEvent.click(screen.getByRole("button", { name: "Connect Feishu" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(/im\.message\.receive_v1/)).toBeTruthy();
    expect(within(dialog).getByText(/Disconnect an account on the desktop app/)).toBeTruthy();

    await userEvent.click(within(dialog).getByRole("button", { name: "Connect" }));
    expect(within(dialog).getByText("Enter the App ID")).toBeTruthy();
    await userEvent.type(within(dialog).getByLabelText("App ID"), "abc");
    await userEvent.click(within(dialog).getByRole("button", { name: "Connect" }));
    expect(within(dialog).getByText("The App ID starts with cli_")).toBeTruthy();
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
    await userEvent.click(screen.getByRole("button", { name: "Connect Feishu" }));
    const dialog = screen.getByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText("App ID"), "cli_0123456789abcdef");
    await userEvent.type(within(dialog).getByLabelText("App Secret"), "wrong");
    await userEvent.click(within(dialog).getByRole("button", { name: "Connect" }));
    expect(await within(dialog).findByText("Feishu refused the app secret")).toBeTruthy();
    expect(within(dialog).getByText("Could not connect")).toBeTruthy();
    // Still open, and ready for another try.
    expect(within(dialog).getByRole("button", { name: "Connect" })).toBeTruthy();
    unmount();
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
    expect(within(dialog).getByText(/Disconnect an account on the desktop app/)).toBeTruthy();

    const input = await within(dialog).findByLabelText("Number on your phone");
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
    expect(await within(dialog).findByText("The code expired. Get a new one.")).toBeTruthy();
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
});
