import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import i18n from "../../i18n/index.js";
import { AccountMembersPage } from "./AccountMembersPage.js";

const mocks = vi.hoisted(() => ({ store: { currentUser: null } as { currentUser: unknown } }));
vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mocks.store,
}));
vi.mock("./components/SubAccountsSection.js", () => ({
  SubAccountsSection: () => <div data-testid="sub-accounts-section" />,
}));

afterEach(cleanup);

describe("AccountMembersPage", () => {
  it("shows the sub-accounts and roles to the account owner", async () => {
    await i18n.changeLanguage("en");
    mocks.store.currentUser = { isOwner: true };
    render(<AccountMembersPage />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Members & permissions");
    expect(screen.getByTestId("sub-accounts-section")).toBeTruthy();
  });

  it("shows an owner-only notice to a member who opens the address", async () => {
    await i18n.changeLanguage("en");
    mocks.store.currentUser = { isOwner: false };
    render(<AccountMembersPage />);
    expect(screen.getByText("Only the account owner can manage members")).toBeTruthy();
    expect(screen.queryByTestId("sub-accounts-section")).toBeNull();
  });
});
