// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AffiliateWorkspaceModel } from "@rivonclaw/core/models";
import i18n from "../../../i18n/index.js";
import { AffiliateAllocationControl } from "./AffiliateAllocationControl.js";

const mocks = vi.hoisted(() => ({
  assign: vi.fn(),
  toast: vi.fn(),
  candidates: {
    data: undefined as unknown,
    error: undefined as Error | undefined,
    loading: false,
  },
  candidateCalls: [] as Array<{ skip?: boolean; variables?: unknown }>,
}));
const workspace = AffiliateWorkspaceModel.create({});

vi.mock("@apollo/client/react", () => ({
  useMutation: () => [mocks.assign, { loading: false }],
  useQuery: (_document: unknown, options: { skip?: boolean; variables?: unknown }) => {
    mocks.candidateCalls.push(options);
    return options.skip ? { data: undefined, error: undefined, loading: false } : mocks.candidates;
  },
}));
vi.mock("../../../components/Toast.js", () => ({ useToast: () => ({ showToast: mocks.toast }) }));
vi.mock("../../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({
    affiliateWorkspace: workspace,
    shops: [{ id: "shop-b", alias: "Shop B", shopName: null, platformShopId: null }],
  }),
}));
vi.mock("../../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({ appSettings: { privacyMode: false } }),
}));

beforeEach(async () => {
  vi.clearAllMocks();
  mocks.candidateCalls.length = 0;
  mocks.candidates.data = {
    affiliateAssignableBusinessDevelopers: [
      { id: "bd-a", displayName: "Alice", uncoveredShopIds: [] },
      { id: "bd-b", displayName: "Bob", uncoveredShopIds: [] },
    ],
  };
  mocks.candidates.error = undefined;
  mocks.candidates.loading = false;
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

function view(owner: string | null = null, onChanged = vi.fn().mockResolvedValue(undefined)) {
  return render(
    <AffiliateAllocationControl
      creatorRelationshipId="relationship-1"
      businessDeveloperId={owner}
      onChanged={onChanged}
    />,
  );
}

it("offers Assign for a public-pool Creator and Change plus release for an owned one", () => {
  view(null);
  expect(screen.getByRole("button", { name: "Assign Creator Manager" })).toBeTruthy();
  expect(
    screen.queryByRole("button", { name: i18n.t("ecommerce.affiliateWorkspace.releaseCreator") }),
  ).toBeNull();
  cleanup();
  view("bd-a");
  expect(screen.getByRole("button", { name: "Change Creator Manager" })).toBeTruthy();
  expect(
    screen.getByRole("button", { name: i18n.t("ecommerce.affiliateWorkspace.releaseCreator") }),
  ).toBeTruthy();
});

it("reads the assignable BDs only once the dialog opens, for this Creator", () => {
  view(null);
  expect(mocks.candidateCalls.every((call) => call.skip)).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Assign Creator Manager" }));
  const last = mocks.candidateCalls.at(-1)!;
  expect(last.skip).toBe(false);
  expect(last.variables).toEqual({ creatorRelationshipId: "relationship-1" });
});

it("names the chosen BD explicitly, never a random assignment, and refreshes the caller", async () => {
  const onChanged = vi.fn().mockResolvedValue(undefined);
  view(null, onChanged);
  mocks.assign.mockResolvedValue({
    data: {
      assignAffiliateBusinessDeveloper: {
        id: "relationship-1",
        creatorId: "creator",
        businessDeveloperId: "bd-b",
        updatedAt: "2026-11-20T00:00:00Z",
      },
    },
  });
  fireEvent.click(screen.getByRole("button", { name: "Assign Creator Manager" }));
  fireEvent.click(screen.getByRole("button", { name: "Creator Manager" }));
  fireEvent.click(screen.getByText("Bob"));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Assign" }));
  });
  await waitFor(() => expect(mocks.assign).toHaveBeenCalledTimes(1));
  expect(mocks.assign.mock.calls[0]![0]).toEqual({
    variables: {
      input: {
        creatorRelationshipId: "relationship-1",
        businessDeveloperId: "bd-b",
        expectedBusinessDeveloperId: null,
      },
    },
  });
  await waitFor(() => expect(onChanged).toHaveBeenCalledTimes(1));
  expect(mocks.toast).toHaveBeenCalledWith("Creator assigned to Bob.", "success");
});

it("does not list the current owner as a candidate", () => {
  view("bd-a");
  fireEvent.click(screen.getByRole("button", { name: "Change Creator Manager" }));
  fireEvent.click(screen.getByRole("button", { name: "Creator Manager" }));
  expect(screen.queryByText("Alice")).toBeNull();
  expect(screen.getByText("Bob")).toBeTruthy();
});

it("shows the refusal when the BD list cannot be read, and the empty state when no BD covers the shops", () => {
  view(null);
  mocks.candidates.error = new Error("outside your region");
  fireEvent.click(screen.getByRole("button", { name: "Assign Creator Manager" }));
  expect(screen.getByText("outside your region")).toBeTruthy();
  cleanup();
  mocks.candidates.error = undefined;
  mocks.candidates.data = { affiliateAssignableBusinessDevelopers: [] };
  view(null);
  fireEvent.click(screen.getByRole("button", { name: "Assign Creator Manager" }));
  expect(screen.getByText(i18n.t("ecommerce.affiliateStaff.allocateEmpty"))).toBeTruthy();
});

it("shows the translated Backend refusal and leaves everything unchanged when the assignment fails", async () => {
  const onChanged = vi.fn();
  view(null, onChanged);
  mocks.assign.mockRejectedValue(
    new Error(i18n.t("ecommerce.affiliateStaff.creatorOutsideRegionScope")),
  );
  fireEvent.click(screen.getByRole("button", { name: "Assign Creator Manager" }));
  fireEvent.click(screen.getByRole("button", { name: "Creator Manager" }));
  fireEvent.click(screen.getByText("Alice"));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Assign" }));
  });
  await waitFor(() =>
    expect(mocks.toast).toHaveBeenCalledWith(
      i18n.t("ecommerce.affiliateStaff.creatorOutsideRegionScope"),
      "error",
    ),
  );
  expect(onChanged).not.toHaveBeenCalled();
});

it("expects the owner the dialog opened on when reassigning an owned Creator", async () => {
  view("bd-a");
  mocks.assign.mockResolvedValue({
    data: {
      assignAffiliateBusinessDeveloper: {
        id: "relationship-1",
        creatorId: "c",
        businessDeveloperId: "bd-b",
        updatedAt: "2026-11-20T00:00:00Z",
      },
    },
  });
  fireEvent.click(screen.getByRole("button", { name: "Change Creator Manager" }));
  fireEvent.click(screen.getByRole("button", { name: "Creator Manager" }));
  fireEvent.click(screen.getByText("Bob"));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Assign" }));
  });
  await waitFor(() => expect(mocks.assign).toHaveBeenCalledTimes(1));
  expect(mocks.assign.mock.calls[0]![0].variables.input.expectedBusinessDeveloperId).toBe("bd-a");
});

it("warns, without blocking the save, when the chosen BD does not cover every shop", async () => {
  mocks.candidates.data = {
    affiliateAssignableBusinessDevelopers: [
      { id: "bd-b", displayName: "Bob", uncoveredShopIds: ["shop-b"] },
    ],
  };
  view(null);
  fireEvent.click(screen.getByRole("button", { name: "Assign Creator Manager" }));
  fireEvent.click(screen.getByRole("button", { name: "Creator Manager" }));
  fireEvent.click(screen.getByText("Bob"));
  expect(
    screen.getByText(
      i18n.t("ecommerce.affiliateStaff.allocateUncoveredWarning", { shops: "Shop B" }),
    ),
  ).toBeTruthy();
  expect((screen.getByRole("button", { name: "Assign" }) as HTMLButtonElement).disabled).toBe(
    false,
  );
});

it("shows the owner-changed message and refreshes when someone else changed the BD", async () => {
  const onChanged = vi.fn().mockResolvedValue(undefined);
  view("bd-a", onChanged);
  mocks.assign.mockRejectedValue({
    errors: [{ extensions: { code: "AFFILIATE_CREATOR_OWNER_CHANGED" } }],
    message: "English",
  });
  fireEvent.click(screen.getByRole("button", { name: "Change Creator Manager" }));
  fireEvent.click(screen.getByRole("button", { name: "Creator Manager" }));
  fireEvent.click(screen.getByText("Bob"));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Assign" }));
  });
  await waitFor(() =>
    expect(mocks.toast).toHaveBeenCalledWith(
      i18n.t("ecommerce.affiliateStaff.ownerChanged"),
      "error",
    ),
  );
  expect(onChanged).toHaveBeenCalledTimes(1);
});
