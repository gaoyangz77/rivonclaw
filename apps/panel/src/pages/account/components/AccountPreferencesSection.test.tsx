import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { applySnapshot, types } from "mobx-state-tree";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import { UserModel } from "../../../store/models/UserModel.js";
import { AccountPreferencesSection } from "./AccountPreferencesSection.js";

const mocks = vi.hoisted(() => ({ store: null as unknown }));
vi.mock("../../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mocks.store,
}));

const USER = { userId: "u1", email: "owner@example.com", createdAt: "2026-11-29T00:00:00Z" };
const Root = types.model({ currentUser: types.maybeNull(UserModel) });

/** `feed` plays the host: Desktop's SSE patch or the web Apollo link writing the saved user into the store. */
function mount(user: Record<string, unknown>, mutate = vi.fn().mockResolvedValue({ data: {} })) {
  const root = Root.create(
    { currentUser: { ...USER, ...user } as never },
    { apolloClient: { mutate } },
  );
  mocks.store = root;
  render(<AccountPreferencesSection />);
  const feed = (patch: Record<string, unknown>) =>
    applySnapshot(root.currentUser!, { ...USER, ...user, ...patch } as never);
  return { root, mutate, feed };
}

/** The AI language control: a `TkChoiceSelect`, like the time zone beside it. */
function localeTrigger(label = "AI language") {
  return screen.getByRole("button", { name: label }) as HTMLButtonElement;
}

function pickLocale(optionLabel: string) {
  fireEvent.click(localeTrigger());
  fireEvent.click(screen.getByRole("option", { name: optionLabel }));
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

describe("AccountPreferencesSection", () => {
  it("shows the stored values to the owner and saves only what changed", async () => {
    const { mutate, feed } = mount({
      locale: GQL.AppLocale.De,
      timeZone: GQL.SupportedTimezone.EuropeBerlin,
    });
    expect(localeTrigger().textContent).toContain("Deutsch");
    fireEvent.click(localeTrigger());
    expect(
      Array.from(document.querySelectorAll(".custom-select-option")).map((o) => o.textContent),
    ).toEqual([
      "Deutsch",
      "English",
      "Español",
      "Français",
      "Bahasa Indonesia",
      "Italiano",
      "ไทย",
      "中文",
    ]);
    fireEvent.click(localeTrigger());
    expect(screen.getByText("Europe/Berlin")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(true);

    pickLocale("中文");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(screen.getByText("Saved.")).toBeTruthy());
    expect(mutate.mock.calls[0]![0].variables).toEqual({ locale: GQL.AppLocale.Zh });
    // The saved value is still shown before the feed delivers it, and stays once it does.
    expect(localeTrigger().textContent).toContain("中文");
    feed({ locale: GQL.AppLocale.Zh, timeZone: GQL.SupportedTimezone.EuropeBerlin });
    await waitFor(() =>
      expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(
        true,
      ),
    );
    expect(localeTrigger().textContent).toContain("中文");
  });

  it("shows English and UTC with a notice when nothing is set, and lets the owner pin the default", async () => {
    const { mutate } = mount({});
    expect(localeTrigger().textContent).toContain("English");
    expect(screen.getByText("UTC")).toBeTruthy();
    expect(screen.getByText("Not set yet. The AI currently uses English and UTC.")).toBeTruthy();

    pickLocale("English");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(mutate).toHaveBeenCalled());
    expect(mutate.mock.calls[0]![0].variables).toEqual({ locale: GQL.AppLocale.En });
  });

  it("surfaces a rejected save and keeps the stored values", async () => {
    const { root } = mount(
      { locale: GQL.AppLocale.Fr, timeZone: GQL.SupportedTimezone.Utc },
      vi.fn().mockRejectedValue(new Error("Only the account owner can do this")),
    );
    pickLocale("Italiano");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toContain(
        "Could not save: Only the account owner can do this",
      ),
    );
    expect(root.currentUser!.locale).toBe("FR");
  });

  it("shows a member the owner's values read-only", () => {
    mount({
      isOwner: false,
      locale: GQL.AppLocale.Th,
      timeZone: GQL.SupportedTimezone.AsiaBangkok,
    });
    expect(localeTrigger().disabled).toBe(true);
    expect(localeTrigger().textContent).toContain("ไทย");
    expect(screen.getByText("Only the account owner can change these settings.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  });

  it("is independent of the Panel display language", async () => {
    mount({ locale: GQL.AppLocale.Zh });
    await i18n.changeLanguage("de");
    expect(i18n.language).toBe("de");
    expect(localeTrigger("KI-Sprache").textContent).toContain("中文");
  });
});
