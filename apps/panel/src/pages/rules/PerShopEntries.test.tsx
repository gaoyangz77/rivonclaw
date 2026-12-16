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
  UnpaidOrderReachoutSettings: ({ shop, evaluationEnabled, holdoutPercent }: any) => (
    <div>{`Unpaid experiments for ${shop.id}: ${evaluationEnabled ? "control on" : "control off"}, ${holdoutPercent}%`}</div>
  ),
}));

import i18n from "../../i18n/index.js";
import { CUSTOMER_SERVICE_PER_SHOP_ENTRIES } from "./per-shop-entries.js";

const [unpaidExperimentEntry] = CUSTOMER_SERVICE_PER_SHOP_ENTRIES;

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
      ["csUnpaidExperiment", true],
    ]);
  });

  describe("unpaid-order experiments", () => {
    const { Section } = unpaidExperimentEntry!;

    it("shows the control group's share, or off", () => {
      hoisted.store.shops = [
        makeShop("a", { unpaidOrderReachoutExperiment: { enabled: true, holdoutPercent: 10 } }),
        makeShop("b", { unpaidOrderReachoutExperiment: { enabled: false, holdoutPercent: 5 } }),
      ];
      render(<Section />);

      expect(within(screen.getByText("Shop a").closest("tr")!).getByText("Control group · 10%")).toBeTruthy();
      expect(within(screen.getByText("Shop b").closest("tr")!).getByText("Off")).toBeTruthy();
    });

    it("no longer carries the note that reminders cannot be an account setting", () => {
      hoisted.store.shops = [makeShop("a")];
      render(<Section />);

      expect(screen.queryByText(/configured per store rather than account-wide/)).toBeNull();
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

    it("opens the experiments dialog seeded from the shop's control group", () => {
      hoisted.store.shops = [
        makeShop("a", { unpaidOrderReachoutExperiment: { enabled: true, holdoutPercent: 10 } }),
      ];
      render(<Section />);

      fireEvent.click(screen.getByRole("button", { name: "Edit" }));
      expect(screen.getByText("Unpaid experiments for a: control on, 10%")).toBeTruthy();
    });
  });
});
