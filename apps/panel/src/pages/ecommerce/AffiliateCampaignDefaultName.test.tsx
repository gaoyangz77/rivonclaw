// @vitest-environment jsdom
import type { DocumentNode } from "graphql";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { ToastProvider } from "../../components/Toast.js";
import { TestWorkspaceTab } from "../../../test/workspace-tab.js";
import { withCampaignListReads } from "../../../test/affiliate-campaign-page-fixtures.js";
import { AffiliateCampaignRoute } from "./AffiliateStaffRoutes.js";

/**
 * ADR-120 in the Campaign wizard: a new Campaign's name follows the seller's default template until
 * the person types one, and a copy is named from the same template. The Backend facts are mocked; the
 * Panel renders them.
 */

vi.mock("../../components/inputs/MessageEmojiPicker.js", () => ({ default: () => null }));
vi.mock("./AffiliateTeamPage.js", () => ({ AffiliateTeamPage: () => null }));

const OWNER = { id: "owner", isOwner: true, permissionScopes: ["AFFILIATE"] };
const LEAD = "1737647724406212416";

const state = vi.hoisted(() => ({
  entityStore: {} as Record<string, unknown>,
  data: {} as Record<string, unknown>,
  namingContext: vi.fn(),
  duplicate: vi.fn(),
}));

vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => state.entityStore }));
vi.mock("@apollo/client/react", () => ({
  useMutation: (document: DocumentNode) => {
    const definition = document.definitions.find((d) => d.kind === "OperationDefinition");
    const operation = definition?.kind === "OperationDefinition" ? definition.name!.value : "";
    return [
      operation === "DuplicateAffiliateCampaign" ? state.duplicate : vi.fn(),
      { loading: false },
    ];
  },
  useLazyQuery: () => [vi.fn(), { loading: false }],
  useApolloClient: () => ({
    query: (options: { variables: unknown }) => state.namingContext(options.variables),
  }),
  useQuery: (_document: DocumentNode, options?: { skip?: boolean }) => ({
    data: options?.skip ? undefined : withCampaignListReads(state.data),
    loading: false,
    error: undefined,
    refetch: vi.fn(),
    fetchMore: vi.fn(),
  }),
}));

const sourceCampaign = {
  id: "c-source",
  userId: "seller",
  shopId: "shop-1",
  name: "Summer list",
  status: "ACTIVE",
  productSnapshot: null,
  searchPlanGuidance: null,
  market: "US",
  dailyOutreachTarget: 20,
  products: [{ productId: LEAD, commissionRatePercent: 10, shopAdsCommissionRatePercent: 10 }],
  selectionPolicy: { strategy: "CREATOR_LIST" },
  searchPlanning: { state: "READY", activePlanId: null, generationRequest: null },
  searchYield: { needsAttention: false, zeroYieldRounds: 0, streakStartedAt: null, scanned: 0, matched: 0, slowedUntil: null },
  collaborationInvitationText: "",
  messageTemplateText: "Hi {{creator_name}}",
  messageTemplateSource: "USER_AUTHORED",
  templateVersion: 1,
  updatedAt: "2026-11-25T08:00:00.000Z",
  createdAt: "2026-11-25T08:00:00.000Z",
  createdByBusinessDeveloperId: null,
  createdBy: { kind: "OWNER", displayName: null },
};

function namingContext(template: string, sequence = 3, productCode: string | null = "Magcom-C") {
  return {
    data: {
      affiliateCampaignNamingContext: {
        template,
        businessDeveloperName: "黄海燕",
        businessDeveloperEnglishName: "Rosa",
        productCode,
        sequence,
      },
    },
  };
}

function renderCampaigns() {
  state.entityStore = {
    currentUser: OWNER,
    // The list shows the sidebar's count of Campaigns whose conditions look too strict.
    sidebarCounts: { refresh: vi.fn(async () => []), count: () => undefined },
    // The page reads the shop list from the entity store; these tests keep their shops in `data`.
    get shops() {
      return (state.data.shops as unknown[] | undefined) ?? [];
    },
    shopListLoadedAt: 1,
    ensureShopsLoaded: async () => {},
    fetchShops: async () => {},
  };
  return render(
    <ToastProvider>
      <TestWorkspaceTab>
        <AffiliateCampaignRoute />
      </TestWorkspaceTab>
    </ToastProvider>,
  );
}

const nameInput = () => screen.getByLabelText("计划名称") as HTMLInputElement;
const productInput = () => screen.getByPlaceholderText("输入准确的 TikTok Shop 商品 ID");

async function openWizardAndPickShop() {
  fireEvent.click(screen.getAllByRole("button", { name: /新建定邀计划/ })[0]);
  fireEvent.click(await screen.findByText("选择已授权店铺"));
  // The dropdown is portalled to the end of the body, after the Campaign table's own shop cell.
  fireEvent.click((await screen.findAllByText("Holylegend")).at(-1)!);
}

beforeEach(async () => {
  await i18n.changeLanguage("zh");
  state.namingContext.mockReset();
  state.duplicate.mockReset();
  state.data = {
    affiliateCampaigns: [sourceCampaign],
    shops: [
      {
        id: "shop-1",
        shopName: "Holylegend",
        alias: null,
        region: "US",
        timezone: "America/Los_Angeles",
        platform: "TIKTOK_SHOP",
        authStatus: "AUTHORIZED",
      },
    ],
  };
});
afterEach(() => cleanup());

describe("default Campaign name in the wizard (ADR-120)", () => {
  it("fills the name from the template once the shop and the lead product are known, and re-renders on a product change", async () => {
    state.namingContext.mockImplementation((variables: { input: { productId: string } }) =>
      Promise.resolve(
        namingContext(
          "{{bd_english_name}}--{{product_id}}--{{sequence}}",
          variables.input.productId === LEAD ? 3 : 1,
        ),
      ),
    );
    renderCampaigns();
    await openWizardAndPickShop();
    // Nothing is asked before the lead product is known.
    expect(state.namingContext).not.toHaveBeenCalled();
    fireEvent.change(screen.getByPlaceholderText("输入准确的 TikTok Shop 商品 ID"), {
      target: { value: LEAD },
    });
    await waitFor(() => expect(nameInput().value).toBe(`Rosa--${LEAD}--3`));
    expect(state.namingContext).toHaveBeenCalledOnce();
    expect(state.namingContext).toHaveBeenCalledWith({
      input: {
        shopId: "shop-1",
        productId: LEAD,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    });
    fireEvent.change(screen.getByPlaceholderText("输入准确的 TikTok Shop 商品 ID"), {
      target: { value: "999" },
    });
    await waitFor(() => expect(nameInput().value).toBe("Rosa--999--1"));
  });

  it("stops following once the person types a name", async () => {
    state.namingContext.mockResolvedValue(namingContext("{{sequence}}"));
    renderCampaigns();
    await openWizardAndPickShop();
    const productInput = screen.getByPlaceholderText("输入准确的 TikTok Shop 商品 ID");
    fireEvent.change(productInput, { target: { value: LEAD } });
    await waitFor(() => expect(nameInput().value).toBe("3"));
    fireEvent.change(nameInput(), { target: { value: "My own name" } });
    fireEvent.change(productInput, { target: { value: "999" } });
    await new Promise((resolve) => setTimeout(resolve, 700));
    expect(nameInput().value).toBe("My own name");
    expect(state.namingContext).toHaveBeenCalledOnce();
  });

  it("changes nothing while the seller has no template", async () => {
    state.namingContext.mockResolvedValue(namingContext(""));
    renderCampaigns();
    await openWizardAndPickShop();
    fireEvent.change(screen.getByPlaceholderText("输入准确的 TikTok Shop 商品 ID"), {
      target: { value: LEAD },
    });
    await waitFor(() => expect(state.namingContext).toHaveBeenCalledOnce());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(nameInput().value).toBe("");
  });

  it("asks for the name after the products, so the default can be filled before anyone types", async () => {
    renderCampaigns();
    await openWizardAndPickShop();
    expect(nameInput().placeholder).toBe("选好商品后自动生成");
    expect(
      productInput().compareDocumentPosition(nameInput()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect((screen.getByRole("button", { name: "使用默认名称" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("puts the default name back after a typed one and follows the product again", async () => {
    state.namingContext.mockImplementation((variables: { input: { productId: string } }) =>
      Promise.resolve(namingContext("{{product_id}}-{{sequence}}", variables.input.productId === LEAD ? 3 : 1)),
    );
    renderCampaigns();
    await openWizardAndPickShop();
    fireEvent.change(nameInput(), { target: { value: "typed first" } });
    fireEvent.change(productInput(), { target: { value: LEAD } });
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(nameInput().value).toBe("typed first");
    expect(state.namingContext).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "使用默认名称" }));
    await waitFor(() => expect(nameInput().value).toBe(`${LEAD}-3`));
    fireEvent.change(productInput(), { target: { value: "999" } });
    await waitFor(() => expect(nameInput().value).toBe("999-1"));
  });

  it("says so when the seller has no template", async () => {
    state.namingContext.mockResolvedValue(namingContext(""));
    renderCampaigns();
    await openWizardAndPickShop();
    fireEvent.change(nameInput(), { target: { value: "typed" } });
    fireEvent.change(productInput(), { target: { value: LEAD } });
    fireEvent.click(screen.getByRole("button", { name: "使用默认名称" }));
    expect(await screen.findByText("卖家还没有设置定邀计划默认名称。")).toBeTruthy();
    expect(nameInput().value).toBe("typed");
  });

  it("starts following again for the next new Campaign", async () => {
    state.namingContext.mockResolvedValue(namingContext("{{sequence}}"));
    renderCampaigns();
    await openWizardAndPickShop();
    fireEvent.change(nameInput(), { target: { value: "typed" } });
    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    await openWizardAndPickShop();
    fireEvent.change(screen.getByPlaceholderText("输入准确的 TikTok Shop 商品 ID"), {
      target: { value: LEAD },
    });
    await waitFor(() => expect(nameInput().value).toBe("3"));
  });
});

describe("copying a Campaign (ADR-120)", () => {
  const copy = { ...sourceCampaign, id: "c-copy", status: "DRAFT" };

  async function copySource() {
    state.duplicate.mockResolvedValue({ data: { duplicateAffiliateCampaign: copy } });
    renderCampaigns();
    fireEvent.click(await screen.findByText("Summer list"));
    fireEvent.click(await screen.findByRole("button", { name: "复制定邀计划" }));
    await waitFor(() => expect(state.duplicate).toHaveBeenCalledOnce());
  }

  it("names the copy from the template, rendered for the source's shop and lead product", async () => {
    state.namingContext.mockResolvedValue(
      namingContext("{{bd_english_name}}-{{product_id}}-{{sequence}}", 2),
    );
    await copySource();
    expect(state.namingContext).toHaveBeenCalledWith({
      input: {
        shopId: "shop-1",
        productId: LEAD,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    });
    expect(state.duplicate).toHaveBeenCalledWith({
      variables: { input: { campaignId: "c-source", name: `Rosa-${LEAD}-2` } },
    });
  });

  it("renders the product code of the lead product, and nothing when it has none", async () => {
    state.namingContext.mockResolvedValue(namingContext("{{bd_english_name}}-{{product_code}}-{{sequence}}", 2));
    await copySource();
    expect(state.duplicate).toHaveBeenCalledWith({
      variables: { input: { campaignId: "c-source", name: "Rosa-Magcom-C-2" } },
    });
  });

  it("keeps the separators when the lead product has no code", async () => {
    state.namingContext.mockResolvedValue(
      namingContext("{{bd_english_name}}-{{product_code}}-{{sequence}}", 2, null),
    );
    await copySource();
    expect(state.duplicate).toHaveBeenCalledWith({
      variables: { input: { campaignId: "c-source", name: "Rosa--2" } },
    });
  });

  it("keeps the old copy name while the seller has no template", async () => {
    state.namingContext.mockResolvedValue(namingContext(""));
    await copySource();
    expect(state.duplicate).toHaveBeenCalledWith({
      variables: { input: { campaignId: "c-source", name: "Summer list（副本）" } },
    });
  });

  it("does not copy when the naming facts cannot be read", async () => {
    state.namingContext.mockRejectedValue(new Error("network failure"));
    renderCampaigns();
    fireEvent.click(await screen.findByText("Summer list"));
    fireEvent.click(await screen.findByRole("button", { name: "复制定邀计划" }));
    await waitFor(() => expect(state.namingContext).toHaveBeenCalledOnce());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(state.duplicate).not.toHaveBeenCalled();
  });
});
