// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { GQL } from "@rivonclaw/core";
import i18n from "../../i18n/index.js";
import {
  getOnboardingStateSnapshot,
  resetOnboardingStateForTests,
  setPendingReturnWizard,
} from "../../lib/onboarding-state.js";
import { ProductKnowledgePage } from "./ProductKnowledgePage.js";

const mocks = vi.hoisted(() => ({
  linkedKnowledgeId: null as string | null,
  detailItem: null as GQL.ProductKnowledge | null,
  listItems: [] as Array<Omit<GQL.ProductKnowledge, "bindings">>,
  openRoute: vi.fn(),
  showToast: vi.fn(),
  mutateFn: vi.fn(async () => ({ data: {} })),
  refetch: vi.fn(async () => ({ data: {} })),
}));

vi.mock("@apollo/client/react", () => ({
  useQuery: (doc: unknown, options?: { variables?: { id?: string } }) => {
    const isDetail = Boolean(options?.variables && "id" in options.variables);
    if (isDetail) {
      return {
        data: mocks.detailItem ? { productKnowledge: mocks.detailItem } : undefined,
        loading: false,
        error: undefined,
        refetch: mocks.refetch,
      };
    }
    return {
      data: {
        productKnowledges: {
          __typename: "ProductKnowledgePage",
          items: mocks.listItems,
          totalCount: mocks.listItems.length,
        },
      },
      loading: false,
      error: undefined,
      refetch: mocks.refetch,
    };
  },
  useLazyQuery: () => [
    vi.fn(async () => ({ data: undefined })),
    { data: undefined, loading: false, error: undefined },
  ],
  useMutation: () => [mocks.mutateFn, { loading: false }],
}));

vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({
    currentUser: { userId: "owner-1", isOwner: true, permissionScopes: [] },
    shops: [],
    authBootstrap: { status: "ready" },
  }),
}));

vi.mock("../../components/Toast.js", () => ({
  useToast: () => ({ showToast: mocks.showToast }),
}));

vi.mock("../../lib/workspace-tab-context.js", () => ({
  useWorkspaceTab: () => ({ tabId: "tab-pk", setDirty: vi.fn() }),
  useWorkspaceViewId: () => [
    mocks.linkedKnowledgeId,
    (id: string | null) => {
      mocks.linkedKnowledgeId = id;
    },
  ],
  useWorkspaceViewParam: (_name: string, values: readonly string[], def: string) => [
    values[0] ?? def,
    vi.fn(),
  ],
}));

vi.mock("./components/ProductKnowledgeExportButton.js", () => ({
  ProductKnowledgeExportButton: () => null,
}));

vi.mock("../../lib/open-route.js", () => ({
  openPanelRoute: (...args: unknown[]) => mocks.openRoute(...args),
}));

beforeEach(async () => {
  vi.clearAllMocks();
  resetOnboardingStateForTests();
  mocks.linkedKnowledgeId = null;
  mocks.detailItem = null;
  mocks.listItems = [];
  await i18n.changeLanguage("zh");
});

afterEach(() => {
  cleanup();
});

describe("ProductKnowledgePage onboarding guidance & return flow", () => {
  it("does not render return banner when pendingReturnWizard is null", () => {
    render(<ProductKnowledgePage />);

    expect(screen.queryByTestId("product-knowledge-return-wizard-banner")).toBeNull();
  });

  it("renders CS guidance banner and returns cleanly to CS Step 3 with pendingWizard restored", () => {
    setPendingReturnWizard({
      target: "cs",
      step: 3,
      returnPath: "/commerce/customer-service/conversations",
    });

    render(<ProductKnowledgePage />);

    const banner = screen.getByTestId("product-knowledge-return-wizard-banner");
    expect(banner.textContent).toContain("正在配置 AI 客服：补充商品知识库");
    expect(banner.textContent).toContain("使用说明");

    fireEvent.click(screen.getByTestId("product-knowledge-return-wizard-cta"));

    expect(mocks.openRoute).toHaveBeenCalledWith("/commerce/customer-service/conversations");
    const snap = getOnboardingStateSnapshot();
    expect(snap.pendingReturnWizard).toBeNull();
    expect(snap.pendingWizard).toBe("cs");
    expect(snap.pendingWizardStep).toBe(3);
  });

  it("renders Affiliate guidance banner and returns to Affiliate onboarding flow", () => {
    setPendingReturnWizard({
      target: "affiliate",
      returnPath: "/commerce/affiliate/campaigns",
    });

    render(<ProductKnowledgePage />);

    const banner = screen.getByTestId("product-knowledge-return-wizard-banner");
    expect(banner.textContent).toContain("正在配置达人建联：补充创意案例与核心卖点");

    fireEvent.click(screen.getByTestId("product-knowledge-return-wizard-cta"));

    expect(mocks.openRoute).toHaveBeenCalledWith("/commerce/affiliate/campaigns");
    const snap = getOnboardingStateSnapshot();
    expect(snap.pendingReturnWizard).toBeNull();
    expect(snap.pendingWizard).toBe("affiliate");
    expect(snap.pendingWizardStep).toBeNull();
  });

  it("renders return banner inside edit modal and enables immediate return after saving", () => {
    const knowledge: GQL.ProductKnowledge = {
      id: "pk-1",
      name: "Vitamin C Serum",
      merchantPid: "GL-VITC-30ML",
      status: GQL.ProductKnowledgeStatus.Active,
      revision: 1,
      usageInstructionsMarkdown: "Apply nightly after cleansing.",
      qaMarkdown: "Q: Sensitive skin? A: Patch test first.",
      creativeCasesMarkdown: "",
      bindingCount: 1,
      bindings: [],
      createdAt: "2026-12-01T00:00:00.000Z",
      updatedAt: "2026-12-01T00:00:00.000Z",
      archivedAt: null,
    };
    mocks.linkedKnowledgeId = "pk-1";
    mocks.detailItem = knowledge;
    setPendingReturnWizard({
      target: "cs",
      step: 4,
      returnPath: "/commerce/customer-service/conversations",
    });

    render(<ProductKnowledgePage />);

    expect(screen.getByTestId("product-knowledge-modal-return-banner")).toBeTruthy();
    fireEvent.click(screen.getByTestId("product-knowledge-modal-return-cta"));

    expect(mocks.openRoute).toHaveBeenCalledWith("/commerce/customer-service/conversations");
    const snap = getOnboardingStateSnapshot();
    expect(snap.pendingWizard).toBe("cs");
    expect(snap.pendingWizardStep).toBe(4);
  });
});
