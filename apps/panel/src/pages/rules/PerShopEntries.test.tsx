// @vitest-environment jsdom

import { observable, runInAction } from "mobx";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({
  store: undefined as unknown as { shops: any[]; allRunProfiles: any[]; availableTools: any[] },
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

const [runProfileEntry, unpaidEntry] = CUSTOMER_SERVICE_PER_SHOP_ENTRIES;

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
      allRunProfiles: [
        { id: "CS_STANDARD", name: "CS_STANDARD", userId: "", selectedToolIds: ["ecom_get_order"] },
        { id: "CUSTOM", name: "Strict profile", userId: "u1", selectedToolIds: ["a", "b", "c"] },
      ],
    },
    { shops: observable.ref, availableTools: observable.ref, allRunProfiles: observable.ref },
  );
});
afterEach(cleanup);

describe("per-shop entries of the Customer Service rules page", () => {
  it("are registered as per-shop entries, after the groups", () => {
    expect(CUSTOMER_SERVICE_PER_SHOP_ENTRIES.map((entry) => [entry.group, entry.perShop])).toEqual([
      ["csRunProfile", true],
      ["csUnpaidReachout", true],
    ]);
  });

  describe("AI permissions", () => {
    const { Section } = runProfileEntry!;

    it("shows the run profile of each shop, or the account default", () => {
      hoisted.store.shops = [makeShop("a", { runProfileId: "CUSTOM" }), makeShop("b")];
      render(<Section />);

      const rowA = screen.getByText("Shop a").closest("tr")!;
      const rowB = screen.getByText("Shop b").closest("tr")!;
      expect(within(rowA).getByText("Strict profile")).toBeTruthy();
      expect(within(rowA).getByText("US")).toBeTruthy();
      expect(within(rowB).getByText("Account default")).toBeTruthy();
      expect(screen.getByText(/set shop by shop|shop by shop/i)).toBeTruthy();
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

    it("saves the chosen profile through the shop's update, then closes", async () => {
      const shop = makeShop("a");
      hoisted.store.shops = [shop];
      render(<Section />);

      fireEvent.click(screen.getByRole("button", { name: "Edit" }));
      const dialog = screen.getByRole("dialog");
      const save = within(dialog).getByRole("button", { name: "Save" }) as HTMLButtonElement;
      expect(save.disabled).toBe(true);

      fireEvent.click(within(dialog).getByRole("button", { name: "Run Profile" }));
      fireEvent.click(screen.getByRole("button", { name: "Strict profile" }));
      expect(within(dialog).getByText("3 tools total")).toBeTruthy();
      expect(save.disabled).toBe(false);
      fireEvent.click(save);

      await waitFor(() =>
        expect(shop.update).toHaveBeenCalledWith({ services: { customerService: { runProfileId: "CUSTOM" } } }),
      );
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    });

    it("keeps the dialog open and says so when the save fails", async () => {
      const shop = makeShop("a", { runProfileId: "CS_STANDARD" });
      shop.update.mockRejectedValue(new Error("boom"));
      hoisted.store.shops = [shop];
      vi.spyOn(console, "error").mockImplementation(() => {});
      render(<Section />);

      fireEvent.click(screen.getByRole("button", { name: "Edit" }));
      const dialog = screen.getByRole("dialog");
      fireEvent.click(within(dialog).getByRole("button", { name: "Run Profile" }));
      fireEvent.click(screen.getByRole("button", { name: "Strict profile" }));
      fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

      await waitFor(() => expect(within(dialog).getByRole("alert")).toBeTruthy());
      expect(screen.getByRole("dialog")).toBeTruthy();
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
