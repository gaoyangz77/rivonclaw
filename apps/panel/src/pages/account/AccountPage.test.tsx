import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { AccountPage } from "./AccountPage.js";

const mocks = vi.hoisted(() => ({
  store: {
    currentUser: { isOwner: true, defaultRunProfileId: null },
    allSurfaces: [],
    allRunProfiles: [],
    refreshBilling: () => Promise.resolve(),
    refreshPlanDefinitions: () => Promise.resolve(),
  },
}));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => mocks.store }));
vi.mock("../../lib/tool-display.js", () => ({ useToolDisplayLabel: () => (id: string) => id }));
vi.mock("./hooks/useSurfaceForm.js", () => ({ useSurfaceForm: () => ({}) }));
vi.mock("./hooks/useRunProfileForm.js", () => ({ useRunProfileForm: () => ({}) }));
vi.mock("./hooks/useDefaultRunProfile.js", () => ({ useDefaultRunProfile: () => ({}) }));
vi.mock("./components/AccountProfileCard.js", () => ({ AccountProfileCard: () => null }));
vi.mock("./components/AccountPreferencesSection.js", () => ({ AccountPreferencesSection: () => null }));
vi.mock("./components/SurfacesSection.js", () => ({ SurfacesSection: () => null }));
vi.mock("./components/SurfaceFormModal.js", () => ({ SurfaceFormModal: () => null }));
vi.mock("./components/SurfacePresetModal.js", () => ({ SurfacePresetModal: () => null }));
vi.mock("./components/RunProfilesSection.js", () => ({ RunProfilesSection: () => null }));
vi.mock("./components/RunProfileFormModal.js", () => ({ RunProfileFormModal: () => null }));
vi.mock("./components/RunProfilePresetModal.js", () => ({ RunProfilePresetModal: () => null }));
vi.mock("./components/SubAccountsSection.js", () => ({
  SubAccountsSection: () => <div data-testid="sub-accounts-section" />,
}));

afterEach(cleanup);

describe("AccountPage", () => {
  it("no longer carries sub-accounts and roles, even for the account owner (they live on Members & permissions)", async () => {
    render(<AccountPage onNavigate={() => {}} />);
    expect(screen.queryByTestId("sub-accounts-section")).toBeNull();
  });
});
