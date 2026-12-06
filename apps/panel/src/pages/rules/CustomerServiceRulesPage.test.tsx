// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ALIGN_SHOP_SETTING_SOURCES_MUTATION,
  FOLLOW_SHOP_SETTING_DEFAULT_MUTATION,
  SET_SHOP_SETTING_DEFAULT_MUTATION,
  SET_SHOP_SETTING_SOURCE_MUTATION,
  SHOP_SETTING_DEFAULTS_QUERY,
} from "../../api/shop-setting-defaults-queries.js";
import { SHOPS_QUERY } from "../../api/shops-queries.js";

const mocks = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock("../../api/apollo-client.js", () => ({
  getClient: () => ({ query: mocks.query, mutate: mocks.mutate }),
}));
vi.mock("../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({ appSettings: { privacyMode: false } }),
}));

import { entityStore } from "../../store/entity-store.js";
import { CustomerServiceRulesPage } from "./CustomerServiceRulesPage.js";
import i18n from "../../i18n/index.js";

const GROUP = "CS_BUSINESS_PROMPT";

interface FakeShop {
  id: string;
  name: string;
  prompt: string;
  mode: string;
  addition: string | null;
  appliedRevision: number;
  failed?: boolean;
}

/** A backend that behaves like ADR-139's, reduced to what the section can see. */
class FakeBackend {
  shops: FakeShop[] = [];
  /** What the account saved; null while it never saved this group (the backend then answers the product default, revision 0). */
  value: { revision: number; updatedAt: string; value: string } | null = null;
  /** The backend sent nothing for the group, which it should never do. */
  omitGroup = false;
  revision = 0;
  /** Shops that keep an old revision after a change, until `drain()`. */
  lagging = new Set<string>();

  add(id: string, prompt: string, mode = "OWN", extra: Partial<FakeShop> = {}) {
    this.shops.push({ id, name: `Shop ${id}`, prompt, mode, addition: null, appliedRevision: 0, ...extra });
  }

  drain() {
    this.lagging.clear();
    for (const shop of this.shops) {
      if (this.value && shop.mode !== "OWN" && !shop.failed) {
        shop.appliedRevision = this.value.revision;
        shop.prompt = shop.mode === "APPEND" ? `${this.value.value}\n\n${shop.addition}` : this.value.value;
      }
    }
  }

  defaults() {
    const current = this.value ?? { revision: 0, updatedAt: "2026-12-03T08:00:00.000Z", value: "" };
    return {
      __typename: "ShopSettingDefaults",
      csBusinessPrompt: this.omitGroup ? null : { __typename: "ShopSettingTextDefault", ...current },
    };
  }

  shopDoc(shop: FakeShop) {
    return {
      __typename: "Shop",
      id: shop.id,
      platform: "TIKTOK_SHOP",
      platformShopId: `P-${shop.id}`,
      region: "US",
      shopName: shop.name,
      accessTokenExpiresAt: null,
      refreshTokenExpiresAt: null,
      settingSources: shop.mode === "OWN" && !shop.appliedRevision ? [] : [
        {
          __typename: "ShopSettingSourceView",
          group: GROUP,
          mode: shop.mode,
          addition: shop.addition,
          appliedRevision: shop.appliedRevision,
          failedAt: shop.failed ? "2026-12-03T08:00:00.000Z" : null,
          failureCode: shop.failed ? "PLAN_FEATURE_REQUIRED" : null,
          failureMessage: null,
        },
      ],
      services: {
        customerService: { enabled: true, businessPrompt: shop.prompt, platformSystemPrompt: "Platform rules text" },
      },
    };
  }

  setDefault(text: string) {
    this.revision += 1;
    this.value = { revision: this.revision, updatedAt: "2026-12-03T08:00:00.000Z", value: text };
  }

  query = async ({ query }: { query: unknown }) => {
    if (query === SHOP_SETTING_DEFAULTS_QUERY) return { data: { shopSettingDefaults: this.defaults() } };
    if (query === SHOPS_QUERY) return { data: { shops: this.shops.map((s) => this.shopDoc(s)) } };
    throw new Error("unexpected query");
  };

  mutate = async ({ mutation, variables }: { mutation: unknown; variables: any }) => {
    if (mutation === SET_SHOP_SETTING_DEFAULT_MUTATION) {
      this.setDefault(variables.input.csBusinessPrompt);
      for (const shop of this.shops) {
        if (shop.mode !== "OWN" && !this.lagging.has(shop.id)) {
          shop.appliedRevision = this.revision;
          shop.prompt = shop.mode === "APPEND" ? `${this.value!.value}\n\n${shop.addition}` : this.value!.value;
        }
      }
      return { data: { setShopSettingDefault: this.defaults() } };
    }
    if (mutation === ALIGN_SHOP_SETTING_SOURCES_MUTATION) {
      for (const shop of this.shops) {
        if (shop.mode === "OWN" && shop.prompt === this.defaults().csBusinessPrompt!.value) {
          Object.assign(shop, { mode: "INHERIT", appliedRevision: this.revision });
        }
      }
      return { data: { alignShopSettingSources: this.defaults() } };
    }
    if (mutation === FOLLOW_SHOP_SETTING_DEFAULT_MUTATION) {
      for (const id of variables.shopIds) {
        const shop = this.shops.find((s) => s.id === id);
        if (!shop) throw refusal("SHOP_SETTING_SHOP_NOT_FOUND");
        Object.assign(shop, {
          mode: "INHERIT",
          addition: null,
          appliedRevision: this.revision,
          prompt: this.defaults().csBusinessPrompt!.value,
        });
      }
      return { data: { followShopSettingDefault: this.defaults() } };
    }
    if (mutation === SET_SHOP_SETTING_SOURCE_MUTATION) {
      const shop = this.shops.find((s) => s.id === variables.shopId)!;
      Object.assign(shop, { mode: variables.mode, addition: variables.addition ?? null, appliedRevision: this.revision });
      if (shop.mode !== "OWN") this.drain();
      return { data: { setShopSettingSource: this.shopDoc(shop) } };
    }
    throw new Error("unexpected mutation");
  };
}

function refusal(code: string) {
  return { errors: [{ message: code, extensions: { code } }] };
}

let backend: FakeBackend;

beforeEach(async () => {
  await i18n.changeLanguage("en");
  backend = new FakeBackend();
  mocks.query.mockReset().mockImplementation(backend.query);
  mocks.mutate.mockReset().mockImplementation(backend.mutate);
  entityStore.clearCloudEntities();
});
afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

/** The page opens on AI Customer Service (the first group); these tests work on the business prompt. */
async function renderSection() {
  render(<CustomerServiceRulesPage />);
  const nav = await screen.findByRole("navigation", { name: "Settings" });
  fireEvent.click(within(nav).getByText("Business prompt"));
  await screen.findByText("Business prompt · Account setting");
}

function mutations(mutation: unknown) {
  return mocks.mutate.mock.calls.filter(([options]) => options.mutation === mutation);
}

describe("Customer Service rules page for a group the account never saved", () => {
  it("shows the account setting editor with the product default, never a request to create one", async () => {
    backend.add("a", "Prompt A");
    await renderSection();
    expect((screen.getByLabelText("Account business prompt") as HTMLTextAreaElement).value).toBe("");
    expect(screen.getByText(/This is the default account setting; it has not been saved yet/)).toBeTruthy();
    expect(screen.getByText(/Shops with exceptions · 1/)).toBeTruthy();
    expect(screen.queryByText(/There is no account setting yet/)).toBeNull();
    expect(screen.queryByRole("button", { name: /Create account setting|Write an account setting|current prompt/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Remove the account setting" })).toBeNull();
  });

  it("lists the setting groups in the approved order with where the account stands", async () => {
    backend.add("a", "Prompt A");
    await renderSection();
    expect(screen.getByText("Customer Service rules")).toBeTruthy();
    const nav = screen.getByRole("navigation", { name: "Settings" });
    const buttons = within(nav).getAllByRole("button");
    expect(buttons.map((button) => button.querySelector("strong, span")?.textContent)).toEqual([
      "AI Customer Service",
      "Business prompt",
      "Logistics reminders",
      "Escalation notice",
      "Bad-review follow-up",
      "Message auto-translation",
      "Refund and return rules",
      "AI handles refunds and returns",
      "Unpaid-order reminders",
    ]);
    expect(within(buttons[8]!).getByText("Set per shop")).toBeTruthy();
    expect(within(nav).getByText("Set per shop", { selector: ".tk-v1-selectable-list-label" })).toBeTruthy();
    // Customer Service registers no account-only entry, so the list has no label for them.
    expect([...nav.querySelectorAll(".tk-v1-selectable-list-label")].map((label) => label.textContent)).toEqual([
      "Set per shop",
    ]);
    expect(within(nav).queryByText("Account-wide, same for every shop")).toBeNull();
    expect(within(buttons[1]!).getByText("Account setting · Following: 0 · Exceptions: 1")).toBeTruthy();
    expect(buttons[1]!.getAttribute("aria-current")).toBe("true");
    expect(buttons[0]!.getAttribute("aria-current")).toBeNull();
  });

  it("saves what the seller writes, the same as an account setting saved before", async () => {
    backend.add("a", "Prompt A");
    await renderSection();
    const save = screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;
    expect(save.disabled).toBe(true); // an empty prompt says nothing yet
    fireEvent.change(screen.getByLabelText("Account business prompt"), { target: { value: "Be kind." } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await screen.findByText("Account setting saved. Shops that follow it will be updated shortly.");
    expect(mutations(SET_SHOP_SETTING_DEFAULT_MUTATION)[0]![0].variables).toEqual({
      input: { group: GROUP, csBusinessPrompt: "Be kind." },
    });
    expect(entityStore.shopSettingDefaults?.csBusinessPrompt?.revision).toBe(1);
    expect(screen.queryByText(/This is the default account setting/)).toBeNull();
    expect(screen.getByText(/Shops with exceptions · 1/)).toBeTruthy();
  });

  it("lets a shop follow the account setting although nothing was saved yet", async () => {
    backend.add("a", "Prompt A");
    await renderSection();
    const list = screen.getByText(/Shops with exceptions · 1/).closest("section")!;
    fireEvent.click(within(list).getByRole("checkbox", { name: "Select Shop a" }));
    fireEvent.click(within(list).getByRole("button", { name: "Make these shops follow the account setting" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/What each of them has now will be replaced by the account setting/)).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "Make 1 shops follow" }));

    await screen.findByText(/Shops switched to the account setting: 1/);
    expect(mutations(FOLLOW_SHOP_SETTING_DEFAULT_MUTATION)[0]![0].variables).toEqual({ group: GROUP, shopIds: ["a"] });
  });

  it("treats a group the backend left out as a failed load, not as no account setting", async () => {
    backend.add("a", "Prompt A");
    backend.omitGroup = true;
    render(<CustomerServiceRulesPage />);
    const nav = await screen.findByRole("navigation", { name: "Settings" });
    fireEvent.click(within(nav).getByText("Business prompt"));
    await screen.findByText("Could not load the account settings.");
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
    expect(screen.queryByLabelText("Account business prompt")).toBeNull();
  });
});

describe("Customer Service rules page with an account setting", () => {
  beforeEach(() => {
    backend.setDefault("Account text");
    backend.add("in1", "Account text", "INHERIT", { appliedRevision: 1 });
    backend.add("in2", "Account text", "INHERIT", { appliedRevision: 1 });
    backend.add("own", "Its own text", "OWN");
    backend.add("app", "Account text\n\nTail", "APPEND", { addition: "Tail", appliedRevision: 1 });
  });

  it("saves an edit of the account setting", async () => {
    await renderSection();
    const save = screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Account business prompt"), { target: { value: "New text" } });
    expect(save.disabled).toBe(false);
    fireEvent.click(save);

    await screen.findByText("Account setting saved. Shops that follow it will be updated shortly.");
    expect(mutations(SET_SHOP_SETTING_DEFAULT_MUTATION)[0]![0].variables.input.csBusinessPrompt).toBe("New text");
    expect(entityStore.shopSettingDefaults?.csBusinessPrompt?.revision).toBe(2);
  });

  it("lists only the exceptions and states how the shops stand", async () => {
    await renderSection();
    expect(screen.getByText("Following: 2")).toBeTruthy();
    // The group list states the same on its row.
    expect(screen.getByText("Account setting · Following: 2 · Exceptions: 2")).toBeTruthy();
    const list = screen.getByText(/Shops with exceptions · 2/).closest("section")!;
    expect(within(list).getByText("Shop own")).toBeTruthy();
    expect(within(list).getByText("Shop app")).toBeTruthy();
    expect(within(list).queryByText("Shop in1")).toBeNull();
    expect(within(list).getByText("Set separately")).toBeTruthy();
    expect(within(list).getByText("Add to the account setting")).toBeTruthy();
  });

  it("searches and pages the exception list", async () => {
    for (let index = 0; index < 25; index += 1) backend.add(`x${index}`, `Own ${index}`, "OWN");
    await renderSection();
    const list = screen.getByText(/Shops with exceptions · 27/).closest("section")!;
    expect(within(list).getByText("1–20 of 27")).toBeTruthy();
    fireEvent.click(within(list).getByRole("button", { name: "Next page" }));
    expect(within(list).getByText("21–27 of 27")).toBeTruthy();

    fireEvent.change(within(list).getByRole("searchbox"), { target: { value: "x7" } });
    expect(within(list).getByText("1–1 of 1")).toBeTruthy();
    expect(within(list).getByText("Shop x7")).toBeTruthy();
    fireEvent.change(within(list).getByRole("searchbox"), { target: { value: "zzz" } });
    expect(within(list).getByText("No shop matches your search.")).toBeTruthy();
  });

  it("changes a shop to append, previews what the AI gets, and saves the choice", async () => {
    await renderSection();
    const row = screen.getByText("Shop own").closest("tr")!;
    fireEvent.click(within(row).getByRole("button", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByTestId("rules-preview-own").textContent).toBe("Its own text");
    expect(within(dialog).getByTestId("rules-preview-platform").textContent).toBe("Platform rules text");

    fireEvent.click(within(dialog).getByRole("radio", { name: /Add to the account setting/ }));
    const save = within(dialog).getByRole("button", { name: "Save" }) as HTMLButtonElement;
    expect(save.disabled).toBe(true); // an addition is required
    fireEvent.change(within(dialog).getByLabelText("Text added for this shop"), {
      target: { value: "Ships Fridays." },
    });
    expect(within(dialog).getByTestId("rules-preview-account").textContent).toBe("Account text");
    expect(within(dialog).getByTestId("rules-preview-addition").textContent).toBe("Ships Fridays.");
    fireEvent.click(save);

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(mutations(SET_SHOP_SETTING_SOURCE_MUTATION)[0]![0].variables).toEqual({
      shopId: "own",
      group: GROUP,
      mode: "APPEND",
      addition: "Ships Fridays.",
    });
    expect(entityStore.shops.find((shop) => shop.id === "own")!.settingSource(GROUP).mode).toBe("APPEND");
  });

  it("moves a shop back to following the account setting", async () => {
    await renderSection();
    const row = screen.getByText("Shop own").closest("tr")!;
    fireEvent.click(within(row).getByRole("button", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("radio", { name: /Follow the account setting/ }));
    expect(within(dialog).getByTestId("rules-preview-account").textContent).toBe("Account text");
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() => expect(screen.queryByText("Shop own")).toBeNull());
    expect(mutations(SET_SHOP_SETTING_SOURCE_MUTATION)[0]![0].variables).toMatchObject({
      mode: "INHERIT",
      addition: null,
    });
  });

  it("aligns identical shops and reports how many switched", async () => {
    backend.add("same", "Account text", "OWN");
    await renderSection();
    const list = screen.getByText(/Shops with exceptions · 3/).closest("section")!;
    expect(within(list).getByText("Shops whose own setting is the same as the account setting: 1")).toBeTruthy();
    fireEvent.click(within(list).getByRole("button", { name: "Make all of them follow" }));
    await screen.findByText("Shops now following the account setting: 1.");
    expect(mutations(ALIGN_SHOP_SETTING_SOURCES_MUTATION)).toHaveLength(1);
    expect(screen.queryByText("Shop same")).toBeNull();
  });

  describe("own settings that equal the account setting", () => {
    beforeEach(() => {
      backend.add("same", "Account text", "OWN");
    });

    it("marks only an own row with the same value, and offers nothing for the others", async () => {
      await renderSection();
      const list = screen.getByText(/Shops with exceptions · 3/).closest("section")!;
      const same = screen.getByText("Shop same").closest("tr")!;
      expect(within(same).getByText("Same as the account setting")).toBeTruthy();
      expect(within(same).getByRole("button", { name: "Make it follow" })).toBeTruthy();
      for (const name of ["Shop own", "Shop app"]) {
        const row = within(list).getByText(name).closest("tr")!;
        expect(within(row).queryByText("Same as the account setting")).toBeNull();
        expect(within(row).queryByRole("button", { name: "Make it follow" })).toBeNull();
      }
      // Nothing was merged by itself.
      expect(mutations(ALIGN_SHOP_SETTING_SOURCES_MUTATION)).toHaveLength(0);
      expect(mutations(FOLLOW_SHOP_SETTING_DEFAULT_MUTATION)).toHaveLength(0);
    });

    it("never marks an append row, even when its text equals the account text", async () => {
      backend.add("app2", "Account text", "APPEND", { addition: "", appliedRevision: 1 });
      await renderSection();
      const row = screen.getByText("Shop app2").closest("tr")!;
      expect(within(row).queryByText("Same as the account setting")).toBeNull();
    });

    it("makes that one shop follow without the replace confirmation", async () => {
      await renderSection();
      const same = screen.getByText("Shop same").closest("tr")!;
      fireEvent.click(within(same).getByRole("button", { name: "Make it follow" }));
      await screen.findByText(/Shops switched to the account setting: 1/);
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(mutations(FOLLOW_SHOP_SETTING_DEFAULT_MUTATION)[0]![0].variables).toEqual({
        group: GROUP,
        shopIds: ["same"],
      });
      expect(screen.queryByText("Shop same")).toBeNull();
      expect(screen.getByText("Shop own")).toBeTruthy();
    });

    it("shows no summary line when no own row equals the account setting", async () => {
      backend.shops = backend.shops.filter((shop) => shop.id !== "same");
      await renderSection();
      expect(screen.queryByRole("button", { name: "Make all of them follow" })).toBeNull();
    });

    it("reminds once after saving the account setting when an own shop now equals it", async () => {
      await renderSection();
      fireEvent.change(screen.getByLabelText("Account business prompt"), { target: { value: "Its own text" } });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      await screen.findByText("Account setting saved. Shops that follow it will be updated shortly.");
      // "own" holds "Its own text", the new account text.
      await screen.findByText("Exception shops whose setting is now the same as the account setting: 1.");
      fireEvent.click(screen.getByRole("button", { name: "Keep them set separately" }));
      expect(screen.queryByText(/Exception shops whose setting is now the same/)).toBeNull();
      // The row keeps its badge; nothing was merged.
      const row = screen.getByText("Shop own").closest("tr")!;
      expect(within(row).getByText("Same as the account setting")).toBeTruthy();
      expect(mutations(ALIGN_SHOP_SETTING_SOURCES_MUTATION)).toHaveLength(0);
    });

    it("makes the shops follow from the reminder", async () => {
      await renderSection();
      fireEvent.change(screen.getByLabelText("Account business prompt"), { target: { value: "Its own text" } });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      const message = await screen.findByText("Exception shops whose setting is now the same as the account setting: 1.");
      fireEvent.click(
        within(message.closest(".tk-v1-alert") as HTMLElement).getByRole("button", { name: "Make all of them follow" }),
      );
      await screen.findByText("Shops now following the account setting: 1.");
      expect(mutations(ALIGN_SHOP_SETTING_SOURCES_MUTATION)).toHaveLength(1);
      expect(screen.queryByText(/Exception shops whose setting is now the same/)).toBeNull();
    });

    it("stays silent after a save when no own shop equals the new account setting", async () => {
      await renderSection();
      fireEvent.change(screen.getByLabelText("Account business prompt"), { target: { value: "Something else" } });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      await screen.findByText("Account setting saved. Shops that follow it will be updated shortly.");
      expect(screen.queryByText(/Exception shops whose setting is now the same/)).toBeNull();
    });
  });

  it("makes selected exception shops follow after a confirmation that counts them", async () => {
    await renderSection();
    const list = screen.getByText(/Shops with exceptions · 2/).closest("section")!;
    expect(within(list).queryByRole("region", { name: "Selected shops" })).toBeNull();

    fireEvent.click(within(list).getByRole("checkbox", { name: "Select Shop own" }));
    const bar = within(list).getByRole("region", { name: "Selected shops" });
    expect(within(bar).getByText("Selected: 1")).toBeTruthy();
    fireEvent.click(within(bar).getByRole("button", { name: "Select all 2 shops with exceptions" }));
    expect(within(bar).getByText("Selected: 2")).toBeTruthy();
    expect(within(bar).queryByRole("button", { name: /Select all/ })).toBeNull();

    fireEvent.click(within(bar).getByRole("button", { name: "Make these shops follow the account setting" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/2 shops will switch to the account setting for “Business prompt”/)).toBeTruthy();
    expect(mutations(FOLLOW_SHOP_SETTING_DEFAULT_MUTATION)).toHaveLength(0);
    fireEvent.click(within(dialog).getByRole("button", { name: "Make 2 shops follow" }));

    await screen.findByText(/Shops switched to the account setting: 2/);
    expect(mutations(FOLLOW_SHOP_SETTING_DEFAULT_MUTATION)[0]![0].variables).toEqual({
      group: GROUP,
      shopIds: ["own", "app"],
    });
    expect(screen.queryByText("Shop own")).toBeNull();
    expect(screen.getByText("Following: 4")).toBeTruthy();
  });

  it("selects the shops of a page with the header box and clears the selection", async () => {
    await renderSection();
    const list = screen.getByText(/Shops with exceptions · 2/).closest("section")!;
    fireEvent.click(within(list).getByRole("checkbox", { name: "Select all shops on this page" }));
    expect(within(list).getByText("Selected: 2")).toBeTruthy();
    fireEvent.click(within(list).getByRole("button", { name: "Clear selection" }));
    expect(within(list).queryByRole("region", { name: "Selected shops" })).toBeNull();
    expect(mutations(FOLLOW_SHOP_SETTING_DEFAULT_MUTATION)).toHaveLength(0);
  });

  it("does not follow anything when the confirmation is cancelled", async () => {
    await renderSection();
    const list = screen.getByText(/Shops with exceptions · 2/).closest("section")!;
    fireEvent.click(within(list).getByRole("checkbox", { name: "Select Shop app" }));
    fireEvent.click(within(list).getByRole("button", { name: "Make these shops follow the account setting" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(mutations(FOLLOW_SHOP_SETTING_DEFAULT_MUTATION)).toHaveLength(0);
    expect(within(list).getByText("Selected: 1")).toBeTruthy();
  });

  it("names the failed shops and the reason", async () => {
    backend.add("bad", "Old", "INHERIT", { appliedRevision: 0, failed: true });
    await renderSection();
    fireEvent.click(screen.getByRole("button", { name: "Failed: 1" }));
    expect(screen.getByText("Plan does not include this feature: 1")).toBeTruthy();
    expect(screen.getByText("Shop bad")).toBeTruthy();
    expect(screen.queryByText(/PLAN_FEATURE_REQUIRED/)).toBeNull();
  });
});

describe("Customer Service rules page pending refresh", () => {
  it("re-reads until no shop is waiting, then stops", async () => {
    backend.setDefault("Account text");
    backend.add("slow", "Old", "INHERIT", { appliedRevision: 0 });
    // Only the interval is faked, so the queries and `findBy` keep running on real timers.
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    await renderSection();
    expect(screen.getByText("Updating: 1")).toBeTruthy();

    const shopReads = () => mocks.query.mock.calls.filter(([o]) => o.query === SHOPS_QUERY).length;
    const before = shopReads();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(shopReads()).toBe(before + 1);

    backend.drain();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(screen.queryByText(/Updating: /)).toBeNull();
    const settled = shopReads();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20000);
    });
    expect(shopReads()).toBe(settled);
  });
});
