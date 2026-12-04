// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SET_SHOP_SETTING_DEFAULT_MUTATION,
  SET_SHOP_SETTING_SOURCE_MUTATION,
  SHOP_SETTING_DEFAULTS_QUERY,
} from "../../api/shop-setting-defaults-queries.js";
import {
  ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION,
  SHOPS_QUERY,
  UPDATE_SHOP_MUTATION,
  VIEWER_SERVICE_EXECUTORS_QUERY,
} from "../../api/shops-queries.js";
import { getHost, installHost, type HostAdapter, type HostCapability } from "../../host/index.js";

const mocks = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock("../../api/apollo-client.js", () => ({
  getClient: () => ({ query: mocks.query, mutate: mocks.mutate }),
}));
vi.mock("../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({ appSettings: { privacyMode: false } }),
}));
vi.mock("../../lib/my-device-id.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../lib/my-device-id.js")>()),
  fetchMyDeviceId: async () => "this-computer",
}));

import { entityStore } from "../../store/entity-store.js";
import { CustomerServiceRulesPage } from "./CustomerServiceRulesPage.js";
import i18n from "../../i18n/index.js";

const STAMP = { revision: 1, updatedAt: "2026-12-03T08:00:00.000Z" };
const GROUP = "CS_AI_ENABLED";

interface FakeShop {
  id: string;
  mode: "OWN" | "INHERIT";
  enabled: boolean;
  device: string | null;
  executor: "NONE" | "DESKTOP" | "BACKEND";
}

/** A backend reduced to what the AI Customer Service section can see. */
const backend = {
  shops: [] as FakeShop[],
  account: null as { enabled: boolean; releaseChatAssignment: boolean } | null,
  cloudAllowed: true,
  refuseAssign: new Set<string>(),
};

function shopDoc(shop: FakeShop) {
  return {
    __typename: "Shop",
    id: shop.id,
    platform: "TIKTOK_SHOP",
    platformShopId: `P-${shop.id}`,
    region: "US",
    shopName: `Shop ${shop.id}`,
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    settingSources: [
      {
        __typename: "ShopSettingSourceView",
        group: GROUP,
        mode: shop.mode,
        addition: null,
        appliedRevision: 1,
        failedAt: null,
        failureCode: null,
        failureMessage: null,
      },
    ],
    services: {
      customerService: { enabled: shop.enabled, csDeviceId: shop.device, executor: shop.executor },
    },
  };
}

function defaultsDoc() {
  return {
    __typename: "ShopSettingDefaults",
    csAiEnabled: backend.account ? { __typename: "x", ...STAMP, value: backend.account } : null,
  };
}

const find = (id: string) => backend.shops.find((shop) => shop.id === id)!;

const desktopHost = getHost();
/** The web's capabilities with the stream feed, so the mocked client's answers reach the store as they do on the web. */
const webHost = { ...desktopHost, capabilities: new Set<HostCapability>(), stateFeed: "stream" } as HostAdapter;

function calls(document: unknown) {
  return mocks.mutate.mock.calls.filter(([options]) => options.mutation === document).map(([options]) => options.variables);
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  backend.shops = [];
  backend.account = null;
  backend.cloudAllowed = true;
  backend.refuseAssign = new Set();
  mocks.query.mockReset().mockImplementation(async ({ query }: { query: unknown }) => {
    if (query === SHOP_SETTING_DEFAULTS_QUERY) return { data: { shopSettingDefaults: defaultsDoc() } };
    if (query === SHOPS_QUERY) return { data: { shops: backend.shops.map(shopDoc) } };
    if (query === VIEWER_SERVICE_EXECUTORS_QUERY) {
      return { data: { viewerServiceExecutors: { customerService: backend.cloudAllowed, affiliate: false } } };
    }
    throw new Error("unexpected query");
  });
  mocks.mutate.mockReset().mockImplementation(async ({ mutation, variables }: any) => {
    if (mutation === SET_SHOP_SETTING_DEFAULT_MUTATION) {
      backend.account = variables.input.csAiEnabled;
      for (const shop of backend.shops) {
        if (shop.mode === "INHERIT") shop.enabled = backend.account!.enabled;
      }
      return { data: { setShopSettingDefault: defaultsDoc() } };
    }
    if (mutation === SET_SHOP_SETTING_SOURCE_MUTATION) {
      const shop = find(variables.shopId);
      shop.mode = variables.mode;
      if (shop.mode === "INHERIT") shop.enabled = backend.account!.enabled;
      return { data: { setShopSettingSource: shopDoc(shop) } };
    }
    if (mutation === UPDATE_SHOP_MUTATION) {
      const shop = find(variables.id);
      const cs = variables.input.services.customerService;
      if (typeof cs.enabled === "boolean") {
        if (cs.enabled !== shop.enabled) shop.mode = "OWN";
        shop.enabled = cs.enabled;
      }
      if (cs.csDeviceId) {
        shop.device = cs.csDeviceId;
        shop.executor = "DESKTOP";
      }
      return { data: { updateShop: shopDoc(shop) } };
    }
    if (mutation === ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION) {
      if (backend.refuseAssign.has(variables.shopId)) {
        return Promise.reject(Object.assign(new Error("refused"), { errors: [{ extensions: { code: "ESCALATION_CHANNEL_NOT_ON_BACKEND" } }] }));
      }
      const shop = find(variables.shopId);
      shop.executor = "BACKEND";
      return { data: { assignShopServiceToBackend: shopDoc(shop) } };
    }
    throw new Error("unexpected mutation");
  });
  entityStore.clearCloudEntities();
});
afterEach(() => {
  cleanup();
  installHost(desktopHost);
});

const shop = (id: string, extra: Partial<FakeShop> = {}): FakeShop => ({
  id,
  mode: "OWN",
  enabled: true,
  device: null,
  executor: "NONE",
  ...extra,
});

async function renderSection() {
  render(<CustomerServiceRulesPage />);
  await screen.findByText("AI Customer Service · Account setting");
}

const exceptionRow = (name: string) => screen.getByText(name).closest("tr")!;

describe("one shop's own AI Customer Service value", () => {
  it("asks the one-shop question and sends the release choice only when ticked", async () => {
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [shop("a", { device: "x", executor: "DESKTOP" })];
    await renderSection();
    fireEvent.click(within(exceptionRow("Shop a")).getByRole("button", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("checkbox", { name: /AI Customer Service/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    const question = (await screen.findByText("Turn off AI Customer Service?")).closest("[role=dialog]") as HTMLElement;
    expect(within(question).getByText(/the AI in this shop no longer replies/)).toBeTruthy();
    // Backing out writes nothing.
    fireEvent.click(within(question).getByRole("button", { name: "Cancel" }));
    expect(calls(UPDATE_SHOP_MUTATION)).toEqual([]);

    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    const again = (await screen.findByText("Turn off AI Customer Service?")).closest("[role=dialog]") as HTMLElement;
    fireEvent.click(
      within(again).getByRole("checkbox", { name: "Also stop TikTok from assigning conversations to the owner account" }),
    );
    fireEvent.click(within(again).getByRole("button", { name: "Turn off AI Customer Service" }));

    await waitFor(() => expect(calls(UPDATE_SHOP_MUTATION)).toHaveLength(1));
    expect(calls(UPDATE_SHOP_MUTATION)[0]).toEqual({
      id: "a",
      input: { services: { customerService: { enabled: false, releaseChatAssignment: true } } },
    });
    // The shop was already on its own value: nothing about its source is written.
    expect(calls(SET_SHOP_SETTING_SOURCE_MUTATION)).toEqual([]);
  });

  it("saves it on with no question, then gives the shop a runner", async () => {
    backend.account = { enabled: false, releaseChatAssignment: false };
    backend.shops = [shop("a", { enabled: false })];
    await renderSection();
    fireEvent.click(within(exceptionRow("Shop a")).getByRole("button", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("checkbox", { name: /AI Customer Service/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() => expect(calls(UPDATE_SHOP_MUTATION)).toHaveLength(2));
    expect(calls(UPDATE_SHOP_MUTATION)[0]).toEqual({
      id: "a",
      input: { services: { customerService: { enabled: true } } },
    });
    // The runner step binds this computer and sends no switch.
    expect(calls(UPDATE_SHOP_MUTATION)[1]).toEqual({
      id: "a",
      input: { services: { customerService: { csDeviceId: "this-computer" } } },
    });
    expect(find("a").executor).toBe("DESKTOP");
  });

  it("writes only the source when a shop is switched to follow, and runs the AI of the shops that now follow it on", async () => {
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [shop("a", { enabled: false })];
    await renderSection();
    fireEvent.click(within(exceptionRow("Shop a")).getByRole("button", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByText("Follow the account setting"));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() => expect(find("a").executor).toBe("DESKTOP"));
    expect(calls(SET_SHOP_SETTING_SOURCE_MUTATION)).toEqual([{ shopId: "a", group: GROUP, mode: "INHERIT", addition: null }]);
    expect(find("a").enabled).toBe(true);
  });
});

describe("the runner for the shops whose AI is on", () => {
  it("says how many have none, in Desktop words, and starts them with one button", async () => {
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [
      shop("a", { mode: "INHERIT" }),
      shop("b", { mode: "INHERIT" }),
      shop("c", { mode: "INHERIT", device: "x", executor: "DESKTOP" }),
      shop("d", { mode: "INHERIT", enabled: false }),
    ];
    await renderSection();
    expect(screen.getByText("2 shops have their AI on, but no computer is running it yet.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Run their AI on this computer" }));
    await waitFor(() => expect(screen.queryByText(/no computer is running it yet/)).toBeNull());
    expect(calls(UPDATE_SHOP_MUTATION).map((call) => call.id).sort()).toEqual(["a", "b"]);
    expect(find("d").executor).toBe("NONE");
  });

  it("says nothing when every shop that has its AI on has a runner", async () => {
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [shop("a", { mode: "INHERIT", executor: "BACKEND" }), shop("b", { mode: "INHERIT", enabled: false })];
    await renderSection();
    expect(screen.queryByText(/but no computer is running it yet/)).toBeNull();
  });

  it("saving the account setting on starts the AI of the following shops that have none, and leaves own-value shops alone", async () => {
    backend.account = { enabled: false, releaseChatAssignment: false };
    backend.shops = [
      shop("a", { mode: "INHERIT", enabled: false }),
      shop("b", { mode: "INHERIT", enabled: false, device: "x", executor: "DESKTOP" }),
      // Keeps its own value: on, with no runner. Its seller may have taken the runner away on purpose.
      shop("c"),
    ];
    await renderSection();
    fireEvent.click(screen.getByRole("checkbox", { name: "AI Customer Service" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByText("Account setting saved. Shops that follow it will be updated shortly.");
    await waitFor(() => expect(find("a").executor).toBe("DESKTOP"));
    expect(calls(UPDATE_SHOP_MUTATION).map((call) => call.id)).toEqual(["a"]);
    expect(find("c").executor).toBe("NONE");
    // The standing note still offers to start it.
    expect(screen.getByText("1 shops have their AI on, but no computer is running it yet.")).toBeTruthy();
  });

  it("on the web uses the cloud words and hands the shops to the cloud runner", async () => {
    installHost(webHost);
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [shop("a", { mode: "INHERIT" })];
    await renderSection();
    expect(screen.getByText("1 shops have their AI on, but it is not handed to the cloud runner yet.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Hand them to the cloud runner" }));
    await waitFor(() => expect(find("a").executor).toBe("BACKEND"));
    expect(calls(ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION)).toEqual([{ shopId: "a", service: "CUSTOMER_SERVICE" }]);
  });

  it("on the web names each shop that could not be started, with its reason", async () => {
    installHost(webHost);
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [shop("a", { mode: "INHERIT" }), shop("b", { mode: "INHERIT" })];
    backend.refuseAssign.add("b");
    await renderSection();
    fireEvent.click(screen.getByRole("button", { name: "Hand them to the cloud runner" }));
    const failed = await screen.findByText("Could not start the AI for 1 shops");
    const alert = failed.closest("[role=alert], div")!.parentElement!;
    expect(within(alert).getByText(/Shop b/)).toBeTruthy();
    expect(within(alert).getByText(/not connected on the web yet/)).toBeTruthy();
    expect(find("a").executor).toBe("BACKEND");
  });

  it("on the web reports 'not available' for every shop when the account may not use the cloud runner", async () => {
    installHost(webHost);
    backend.cloudAllowed = false;
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [shop("a", { mode: "INHERIT" })];
    await renderSection();
    fireEvent.click(screen.getByRole("button", { name: "Hand them to the cloud runner" }));
    await screen.findByText("Could not start the AI for 1 shops");
    expect(screen.getByText(/is not available for your account yet/)).toBeTruthy();
    expect(calls(ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION)).toEqual([]);
  });
});

describe("adding an exception", () => {
  const openPicker = async () => {
    fireEvent.click(screen.getByRole("button", { name: "Add an exception" }));
    return screen.findByRole("dialog");
  };

  it("lists only the shops that follow the account setting, and the search narrows them", async () => {
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [
      shop("a", { mode: "INHERIT", executor: "BACKEND" }),
      shop("b", { mode: "INHERIT", executor: "BACKEND" }),
      shop("c", { executor: "BACKEND" }),
    ];
    await renderSection();
    const picker = await openPicker();
    expect(within(picker).getByText("Choose the shops to set on their own")).toBeTruthy();
    expect(within(picker).getByText("Shop a")).toBeTruthy();
    expect(within(picker).getByText("Shop b")).toBeTruthy();
    expect(within(picker).queryByText("Shop c")).toBeNull();

    fireEvent.change(within(picker).getByRole("searchbox"), { target: { value: "Shop b" } });
    expect(within(picker).queryByText("Shop a")).toBeNull();
    fireEvent.change(within(picker).getByRole("searchbox"), { target: { value: "nothing like it" } });
    expect(within(picker).getByText("No shop matches your search.")).toBeTruthy();
  });

  it("opens the shop's dialog on 'use its own', and saving makes it an exception (source, then value)", async () => {
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [shop("a", { mode: "INHERIT", executor: "BACKEND" }), shop("b", { mode: "INHERIT", executor: "BACKEND" })];
    await renderSection();
    const picker = await openPicker();
    fireEvent.click(within(picker).getByRole("checkbox", { name: "Select Shop a" }));
    fireEvent.click(within(picker).getByRole("button", { name: "Set 1 shops on their own" }));

    const dialog = (await screen.findByText("Shop a · AI Customer Service")).closest("[role=dialog]") as HTMLElement;
    expect(within(dialog).getByRole("radio", { name: /Set separately/ }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(within(dialog).getByRole("checkbox", { name: /AI Customer Service/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    const question = (await screen.findByText("Turn off AI Customer Service?")).closest("[role=dialog]") as HTMLElement;
    fireEvent.click(within(question).getByRole("button", { name: "Turn off AI Customer Service" }));

    await waitFor(() => expect(find("a").enabled).toBe(false));
    const order = mocks.mutate.mock.calls.map(([options]) => options.mutation);
    expect(order).toEqual([SET_SHOP_SETTING_SOURCE_MUTATION, UPDATE_SHOP_MUTATION]);
    expect(calls(SET_SHOP_SETTING_SOURCE_MUTATION)).toEqual([{ shopId: "a", group: GROUP, mode: "OWN" }]);
    expect(find("a").mode).toBe("OWN");
    expect(find("b").mode).toBe("INHERIT");
  });

  it("cancelling the picker or the dialog leaves the shop following", async () => {
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [shop("a", { mode: "INHERIT", executor: "BACKEND" })];
    await renderSection();
    const picker = await openPicker();
    fireEvent.click(within(picker).getByRole("checkbox", { name: "Select Shop a" }));
    fireEvent.click(within(picker).getByRole("button", { name: "Set 1 shops on their own" }));
    const dialog = (await screen.findByText("Shop a · AI Customer Service")).closest("[role=dialog]") as HTMLElement;
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(mocks.mutate).not.toHaveBeenCalled();
    expect(find("a").mode).toBe("INHERIT");
  });

  it("is offered when there are no exceptions yet", async () => {
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [shop("a", { mode: "INHERIT", executor: "BACKEND" })];
    await renderSection();
    expect(screen.getByText("No exceptions: every shop follows the account setting.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add an exception" })).toBeTruthy();
  });

  it("is not offered when no shop follows the account setting", async () => {
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [shop("a", { executor: "BACKEND" })];
    await renderSection();
    expect(screen.queryByRole("button", { name: "Add an exception" })).toBeNull();
  });
});

describe("giving several shops the same own value", () => {
  it("adding several exceptions at once opens the bulk dialog and saves the value into each shop", async () => {
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [
      shop("a", { mode: "INHERIT", executor: "BACKEND" }),
      shop("b", { mode: "INHERIT", executor: "BACKEND" }),
      shop("c", { mode: "INHERIT", executor: "BACKEND" }),
    ];
    await renderSection();
    fireEvent.click(screen.getByRole("button", { name: "Add an exception" }));
    const picker = await screen.findByRole("dialog");
    fireEvent.click(within(picker).getByRole("checkbox", { name: "Select Shop a" }));
    fireEvent.click(within(picker).getByRole("checkbox", { name: "Select Shop b" }));
    fireEvent.click(within(picker).getByRole("button", { name: "Set 2 shops on their own" }));

    const dialog = (await screen.findByText(/Edit 2 shops together/)).closest("[role=dialog]") as HTMLElement;
    expect(within(dialog).getByText(/these 2 shops all use this setting/)).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("checkbox", { name: /AI Customer Service/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save to 2 shops" }));
    const question = (await screen.findByText("Turn off AI Customer Service?")).closest("[role=dialog]") as HTMLElement;
    expect(within(question).getByText(/the AI in these shops no longer replies/)).toBeTruthy();
    fireEvent.click(within(question).getByRole("button", { name: "Turn off AI Customer Service" }));

    await screen.findByText("Saved to 2 shops. They are now listed under shops with exceptions.");
    expect(calls(SET_SHOP_SETTING_SOURCE_MUTATION).map((call) => call.shopId).sort()).toEqual(["a", "b"]);
    expect(calls(UPDATE_SHOP_MUTATION).map((call) => call.id).sort()).toEqual(["a", "b"]);
    expect(find("a")).toMatchObject({ mode: "OWN", enabled: false });
    expect(find("b")).toMatchObject({ mode: "OWN", enabled: false });
    expect(find("c")).toMatchObject({ mode: "INHERIT", enabled: true });
  });

  it("picking one shop in the picker still opens that shop's own dialog", async () => {
    backend.account = { enabled: true, releaseChatAssignment: false };
    backend.shops = [shop("a", { mode: "INHERIT", executor: "BACKEND" }), shop("b", { mode: "INHERIT", executor: "BACKEND" })];
    await renderSection();
    fireEvent.click(screen.getByRole("button", { name: "Add an exception" }));
    const picker = await screen.findByRole("dialog");
    fireEvent.click(within(picker).getByRole("checkbox", { name: "Select Shop b" }));
    fireEvent.click(within(picker).getByRole("button", { name: "Set 1 shops on their own" }));
    await screen.findByText("Shop b · AI Customer Service");
    expect(screen.queryByText(/Edit 1 shops together/)).toBeNull();
  });

  it("edits the ticked exception shops together, turning the AI on and giving each a runner", async () => {
    backend.account = { enabled: false, releaseChatAssignment: false };
    backend.shops = [shop("a", { enabled: false }), shop("b", { enabled: false }), shop("c", { enabled: false })];
    await renderSection();
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Shop a" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Shop b" }));
    fireEvent.click(screen.getByRole("button", { name: "Edit these shops together" }));

    const dialog = (await screen.findByText(/Edit 2 shops together/)).closest("[role=dialog]") as HTMLElement;
    fireEvent.click(within(dialog).getByRole("checkbox", { name: /AI Customer Service/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save to 2 shops" }));

    await screen.findByText("Saved to 2 shops. They are now listed under shops with exceptions.");
    expect(find("a")).toMatchObject({ enabled: true, executor: "DESKTOP" });
    expect(find("b")).toMatchObject({ enabled: true, executor: "DESKTOP" });
    expect(find("c")).toMatchObject({ enabled: false, executor: "NONE" });
    // The shops were already their own: no source is written.
    expect(calls(SET_SHOP_SETTING_SOURCE_MUTATION)).toEqual([]);
    // The selection is gone with the dialog.
    expect(screen.queryByText("Selected: 2")).toBeNull();
  });

  it("keeps the dialog open when a shop is refused, names it, and retries only that one", async () => {
    backend.account = { enabled: false, releaseChatAssignment: false };
    backend.shops = [shop("a", { enabled: false }), shop("b", { enabled: false })];
    const refuse = new Set(["b"]);
    const original = mocks.mutate.getMockImplementation()!;
    mocks.mutate.mockImplementation(async (options: any) => {
      if (options.mutation === UPDATE_SHOP_MUTATION && options.variables.id === "b" && refuse.has("b") && options.variables.input.services.customerService.enabled !== undefined && !options.variables.input.services.customerService.csDeviceId) {
        throw Object.assign(new Error("refused"), { errors: [{ extensions: { code: "SHOP_SETTING_VALUE_INVALID" } }] });
      }
      return original(options);
    });
    await renderSection();
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Shop a" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Shop b" }));
    fireEvent.click(screen.getByRole("button", { name: "Edit these shops together" }));
    const dialog = (await screen.findByText(/Edit 2 shops together/)).closest("[role=dialog]") as HTMLElement;
    fireEvent.click(within(dialog).getByRole("checkbox", { name: /AI Customer Service/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save to 2 shops" }));

    await within(dialog).findByText("Saved: 1 shops. Not saved: 1 shops");
    expect(find("a").enabled).toBe(true);
    expect(find("b").enabled).toBe(false);

    refuse.clear();
    mocks.mutate.mockClear();
    fireEvent.click(within(dialog).getByRole("button", { name: "Retry the failed ones" }));
    await screen.findByText("Saved to 2 shops. They are now listed under shops with exceptions.");
    expect(find("b").enabled).toBe(true);
    expect(calls(UPDATE_SHOP_MUTATION).every((call) => call.id === "b")).toBe(true);
  });
});
