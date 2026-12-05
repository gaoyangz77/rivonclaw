// @vitest-environment jsdom

import { observable, runInAction } from "mobx";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({
  store: undefined as unknown as { shops: any[]; availableTools: any[] },
}));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => hoisted.store }));
vi.mock("../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({ appSettings: { privacyMode: false } }),
}));
vi.mock("./components/UnpaidOrderReachoutSettings.js", () => ({
  UnpaidOrderReachoutSettings: ({ shop, enabled, stages }: any) => (
    <div>{`Unpaid editor for ${shop.id}: ${enabled ? "on" : "off"}, ${stages.length} stage(s)`}</div>
  ),
}));

import i18n from "../../i18n/index.js";
import { CUSTOMER_SERVICE_PER_SHOP_ENTRIES } from "./per-shop-entries.js";

const [unpaidEntry] = CUSTOMER_SERVICE_PER_SHOP_ENTRIES;

function makeShop(id: string, services: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) {
  return {
    id,
    shopName: `Shop ${id}`,
    platformShopId: `P-${id}`,
    region: "US",
    services: { customerService: services },
    update: vi.fn().mockResolvedValue(undefined),
    ...extra,
  };
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  // Reassigning `shops` re-renders the observers, as a store refresh does; the shops themselves stay plain.
  hoisted.store = observable(
    {
      shops: [] as any[],
      availableTools: [] as any[],
    },
    { shops: observable.ref, availableTools: observable.ref },
  );
});
afterEach(cleanup);

describe("per-shop entries of the Customer Service rules page", () => {
  it("are registered as per-shop entries, after the groups", () => {
    expect(CUSTOMER_SERVICE_PER_SHOP_ENTRIES.map((entry) => [entry.group, entry.perShop])).toEqual([
      ["csUnpaidReachout", true],
    ]);
  });

  describe("unpaid-order reminders", () => {
    const { Section } = unpaidEntry!;

    it("shows on with the number of stages, or off", () => {
      hoisted.store.shops = [
        makeShop("a", { unpaidOrderReachoutEnabled: true, unpaidOrderReachoutStages: [{}, {}] }),
        makeShop("b", { unpaidOrderReachoutEnabled: false, unpaidOrderReachoutStages: [{}] }),
      ];
      render(<Section />);

      expect(within(screen.getByText("Shop a").closest("tr")!).getByText("On · 2 reminder step(s)")).toBeTruthy();
      expect(within(screen.getByText("Shop b").closest("tr")!).getByText("Off")).toBeTruthy();
    });

    it("pages and searches a long shop list instead of rendering every shop", () => {
      hoisted.store.shops = Array.from({ length: 45 }, (_, index) => makeShop(`s${index}`));
      render(<Section />);

      expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(20);
      expect(screen.getByText("1–20 of 45")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Next page" }));
      expect(screen.getByText("21–40 of 45")).toBeTruthy();

      fireEvent.change(screen.getByRole("searchbox"), { target: { value: "s44" } });
      expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(1);
      expect(screen.getByText("Shop s44")).toBeTruthy();
    });

    it("closes the dialog when its shop is removed from the store", async () => {
      hoisted.store.shops = [makeShop("a"), makeShop("b")];
      render(<Section />);
      fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]!);
      expect(screen.getByRole("dialog")).toBeTruthy();

      runInAction(() => {
        hoisted.store.shops = [makeShop("b")];
      });
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    });

    it("opens the reminder editor seeded from the shop", () => {
      hoisted.store.shops = [
        makeShop("a", {
          unpaidOrderReachoutEnabled: true,
          unpaidOrderReachoutStages: [{ id: "x", enabled: true, delayMinutes: 3, messageTemplate: "Hi" }],
        }),
      ];
      render(<Section />);

      fireEvent.click(screen.getByRole("button", { name: "Edit" }));
      expect(screen.getByText("Unpaid editor for a: on, 1 stage(s)")).toBeTruthy();
    });
  });
});
