// @vitest-environment jsdom
import type { DocumentNode } from "graphql";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { ToastProvider } from "../../components/Toast.js";
import { TestWorkspaceTab } from "../../../test/workspace-tab.js";
import { withCampaignListReads } from "../../../test/affiliate-campaign-page-fixtures.js";
import { AffiliateCampaignRoute } from "./AffiliateStaffRoutes.js";
import { AffiliateAccessContext } from "../../hooks/useAffiliateAccess.js";
import {
  AFFILIATE_BUSINESS_DEVELOPER_ACCESS,
  affiliateBusinessDeveloperAccess,
  type AffiliateAccess,
} from "../../lib/affiliate-access.js";

/**
 * Wizard defaults and options: the commission defaults of a new product row, the Creator-list-only
 * "reach protected Creators" option (ADR-121) and the first-touch tooltips.
 */

vi.mock("../../components/inputs/MessageEmojiPicker.js", () => ({ default: () => null }));
vi.mock("./AffiliateTeamPage.js", () => ({ AffiliateTeamPage: () => null }));
vi.mock("./hooks/useCreatorListDraft.js", () => ({
  useCreatorListDraft: () => ({
    draft: {
      status: "ready",
      fileName: "list.xlsx",
      prepared: { usernames: ["alpha"], duplicateCount: 0, invalid: [], tooMany: false },
    },
    readFile: vi.fn(),
    reset: vi.fn(),
  }),
}));

const OWNER = { id: "owner", isOwner: true, permissionScopes: ["AFFILIATE"] };
const LEAD = "1737647724406212416";

const state = vi.hoisted(() => ({
  entityStore: {} as Record<string, unknown>,
  data: {} as Record<string, unknown>,
  write: vi.fn(),
  preview: {} as Record<string, unknown>,
}));

vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => state.entityStore }));
vi.mock("@apollo/client/react", () => ({
  useMutation: (document: DocumentNode) => {
    const definition = document.definitions.find((d) => d.kind === "OperationDefinition");
    const operation = definition?.kind === "OperationDefinition" ? definition.name!.value : "";
    // The pre-launch check is not what these tests are about: it stays pending, which never blocks the write.
    const handler =
      operation === "WriteAffiliateCampaign"
        ? state.write
        : operation === "AnalyzeAffiliateCampaignDraft"
          ? vi.fn(() => new Promise(() => {}))
          : vi.fn();
    return [handler, { loading: false }];
  },
  useLazyQuery: () => [
    vi.fn(() => Promise.resolve({ data: { affiliateCampaignProductPreview: state.preview } })),
    { loading: false },
  ],
  useApolloClient: () => ({
    query: () =>
      Promise.resolve({
        data: {
          affiliateCampaignNamingContext: {
            template: "",
            businessDeveloperName: null,
            businessDeveloperEnglishName: null,
            sequence: 1,
          },
        },
      }),
  }),
  useQuery: (_document: DocumentNode, options?: { skip?: boolean }) => ({
    data: options?.skip ? undefined : withCampaignListReads(state.data),
    loading: false,
    error: undefined,
    refetch: vi.fn(),
    fetchMore: vi.fn(),
  }),
}));

const stored = {
  id: "c-1",
  userId: "seller",
  shopId: "shop-1",
  name: "Stored list",
  status: "ACTIVE",
  productSnapshot: {
    productId: LEAD,
    title: "Compact product",
    categoryPathNames: ["Home"],
    minimumPriceUsdAmount: 10,
    maximumPriceUsdAmount: 10,
    observedAt: "2026-11-25T08:00:00.000Z",
    snapshotHash: "a".repeat(64),
    status: "ACTIVATE",
    brandName: null,
    coverImage: null,
  },
  searchPlanGuidance: null,
  market: "US",
  dailyOutreachTarget: 20,
  products: [{ productId: LEAD, commissionRatePercent: 12, shopAdsCommissionRatePercent: 7 }],
  selectionPolicy: { strategy: "CREATOR_LIST" },
  searchPlanning: { state: "READY", activePlanId: null, generationRequest: null },
  searchYield: { needsAttention: false, zeroYieldRounds: 0, streakStartedAt: null, scanned: 0, matched: 0, slowedUntil: null },
  collaborationInvitationText: "Welcome to our shop",
  messageTemplateText: "Hi {{creator_name}}",
  messageTemplateSource: "USER_AUTHORED",
  firstTouchMode: "DIRECT_MESSAGE",
  reachProtectedCreators: true,
  templateVersion: 1,
  updatedAt: "2026-11-25T08:00:00.000Z",
  createdAt: "2026-11-25T08:00:00.000Z",
  createdByBusinessDeveloperId: null,
  createdBy: { kind: "OWNER", displayName: null },
};

function renderCampaigns(access?: AffiliateAccess) {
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
  const page = <AffiliateCampaignRoute />;
  return render(
    <ToastProvider>
      <TestWorkspaceTab>
        {access ? (
          <AffiliateAccessContext.Provider value={access}>{page}</AffiliateAccessContext.Provider>
        ) : (
          page
        )}
      </TestWorkspaceTab>
    </ToastProvider>,
  );
}

const CHECKBOX = "触达保护达人";
const numberInputs = () => screen.getAllByRole("spinbutton") as HTMLInputElement[];

async function openWizard() {
  fireEvent.click(screen.getAllByRole("button", { name: /新建定邀计划/ })[0]);
  fireEvent.click(await screen.findByText("选择已授权店铺"));
  fireEvent.click((await screen.findAllByText("Holylegend")).at(-1)!);
}

async function reachStepTwo() {
  await openWizard();
  fireEvent.change(screen.getByPlaceholderText("输入准确的 TikTok Shop 商品 ID"), {
    target: { value: LEAD },
  });
  fireEvent.change(screen.getByLabelText("计划名称"), { target: { value: "My list" } });
  fireEvent.click(screen.getByRole("button", { name: "抓取商品" }));
  await screen.findByText("已验证的商品信息");
  fireEvent.click(screen.getByRole("button", { name: "继续" }));
  await screen.findByText("设置每日目标和筛选条件");
}

/** The strategy title also appears elsewhere on the step, so click the strategy choice itself. */
function chooseCreatorListStrategy() {
  const title = i18n.t("ecommerce.affiliateCampaign.creatorList.strategyTitle");
  const choice = screen
    .getAllByText(title)
    .map((node) => node.closest('button[role="radio"]'))
    .find(Boolean)!;
  fireEvent.click(choice);
}

beforeEach(async () => {
  await i18n.changeLanguage("zh");
  state.write.mockReset();
  state.preview = {
    productId: LEAD,
    title: "Compact product",
    categoryPathNames: ["Home"],
    minimumPriceUsdAmount: 10,
    maximumPriceUsdAmount: 10,
    observedAt: "2026-11-25T08:00:00.000Z",
    snapshotHash: "a".repeat(64),
    status: "ACTIVATE",
    brandName: null,
    coverImage: null,
  };
  state.data = {
    affiliateCampaigns: [stored],
    shops: [
      {
        id: "shop-1",
        shopName: "Holylegend",
        alias: null,
        region: "US",
        timezone: "America/Los_Angeles",
        platform: "TIKTOK_SHOP",
        authStatus: "AUTHORIZED",
        services: { affiliateService: { campaignDailyCreatorOutreachLimit: 100 } },
      },
    ],
  };
});
afterEach(() => cleanup());

describe("commission defaults of a new product row", () => {
  it("starts the first row at 10% and Shop Ads 5%, and so does an added row", async () => {
    renderCampaigns();
    await openWizard();
    expect(numberInputs().map((input) => input.value)).toEqual(["10", "5"]);
    fireEvent.click(screen.getByRole("button", { name: /添加商品/ }));
    expect(numberInputs().map((input) => input.value)).toEqual(["10", "5", "10", "5"]);
  });
});

describe("reach protected Creators (ADR-121)", () => {
  it("is shown only for the Creator-list strategy, off by default, and goes out with the write", async () => {
    state.write.mockResolvedValue({ data: { writeAffiliateCampaign: { ...stored, id: "c-new" } } });
    renderCampaigns();
    await reachStepTwo();
    expect(screen.queryByLabelText(CHECKBOX)).toBeNull();

    chooseCreatorListStrategy();
    const checkbox = (await screen.findByLabelText(CHECKBOX)) as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
    expect(screen.getByText(/不勾选时，保护名单里的达人不会收到任何定邀计划的联系/)).toBeTruthy();
    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);

    fireEvent.change(document.querySelector('input[type="email"]')!, {
      target: { value: "seller@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    const template = await screen.findByPlaceholderText(/你好 \{\{creator_name\}\}/);
    fireEvent.change(template, { target: { value: "Hi {{creator_name}}" } });
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    expect(await screen.findByText("已开启：保护达人也会收到邀约")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "创建并开启" }));

    await waitFor(() => expect(state.write).toHaveBeenCalledOnce());
    expect(state.write.mock.calls[0][0].variables.input).toMatchObject({
      selectionPolicy: { strategy: "CREATOR_LIST" },
      reachProtectedCreators: true,
      creatorUsernames: ["alpha"],
    });
  });

  it("loads the stored value into an edit and shows it in the Campaign detail", async () => {
    renderCampaigns();
    fireEvent.click(await screen.findByText("Stored list"));
    // The detail shows the option as a badge next to the Campaign's other settings.
    expect(await screen.findAllByText(CHECKBOX)).not.toHaveLength(0);
    fireEvent.click(await screen.findByRole("button", { name: "修改配置" }));
    // Step 1 first; the strategy is locked to the Creator list for an existing list Campaign.
    // An edit opens every step in the rail.
    fireEvent.click(await screen.findByRole("button", { name: /^目标与筛选/ }));
    const checkbox = (await screen.findByLabelText(CHECKBOX)) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
  });
});

describe("exclude other BDs' Creators (ADR-137)", () => {
  const EXCLUDE = "排除已分配给其他 BD 的专属达人";

  it("is not offered on an admin's new list", async () => {
    renderCampaigns();
    await reachStepTwo();
    chooseCreatorListStrategy();
    await screen.findByLabelText(CHECKBOX);
    expect(screen.queryByLabelText(EXCLUDE)).toBeNull();
  });

  it("is on by default for a BD's new list and goes out with the write", async () => {
    state.write.mockResolvedValue({ data: { writeAffiliateCampaign: { ...stored, id: "c-new" } } });
    renderCampaigns(AFFILIATE_BUSINESS_DEVELOPER_ACCESS);
    await reachStepTwo();
    const checkbox = (await screen.findByLabelText(EXCLUDE)) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
    fireEvent.change(document.querySelector('input[type="email"]')!, {
      target: { value: "seller@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    const template = await screen.findByPlaceholderText(/你好 \{\{creator_name\}\}/);
    fireEvent.change(template, { target: { value: "Hi {{creator_name}}" } });
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    expect(await screen.findByText("已开启：跳过其他 BD 的专属达人")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^创建(?!时间|人)/ }));
    await waitFor(() => expect(state.write).toHaveBeenCalledOnce());
    expect(state.write.mock.calls[0][0].variables.input).toMatchObject({
      selectionPolicy: { strategy: "CREATOR_LIST" },
      excludeOtherBusinessDevelopersCreators: true,
    });
  });

  it("is offered on a search Campaign a BD with the search switch on creates, on by default", async () => {
    state.write.mockResolvedValue({ data: { writeAffiliateCampaign: { ...stored, id: "c-new" } } });
    renderCampaigns(affiliateBusinessDeveloperAccess(true));
    await reachStepTwo();
    // The BD starts on the rule search and may pick any of the three strategies.
    for (const key of ["strategyRuleTitle", "strategyMlTitle", "creatorList.strategyTitle"]) {
      const title = i18n.t(`ecommerce.affiliateCampaign.${key}`);
      expect(
        screen.getAllByText(title).some((node) => node.closest('button[role="radio"]')),
        key,
      ).toBe(true);
    }
    const checkbox = (await screen.findByLabelText(EXCLUDE)) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
    expect(screen.queryByLabelText("只找垂类达人")).not.toBeNull();
  });

  it("offers a BD with the switch off the Creator list alone", async () => {
    renderCampaigns(AFFILIATE_BUSINESS_DEVELOPER_ACCESS);
    await reachStepTwo();
    const radios = (title: string) =>
      screen.queryAllByText(title).filter((node) => node.closest('button[role="radio"]'));
    expect(radios(i18n.t("ecommerce.affiliateCampaign.strategyRuleTitle"))).toHaveLength(0);
    expect(radios(i18n.t("ecommerce.affiliateCampaign.strategyMlTitle"))).toHaveLength(0);
    expect(radios(i18n.t("ecommerce.affiliateCampaign.creatorList.strategyTitle"))).not.toHaveLength(
      0,
    );
  });

  it("still edits a BD's own search Campaign after its switch was turned off, with the option", async () => {
    state.data = {
      ...state.data,
      affiliateCampaigns: [
        {
          ...stored,
          selectionPolicy: { strategy: "MARKETPLACE_RULES" },
          createdByBusinessDeveloperId: "bd-1",
          excludeOtherBusinessDevelopersCreators: true,
        },
      ],
    };
    renderCampaigns(AFFILIATE_BUSINESS_DEVELOPER_ACCESS);
    fireEvent.click(await screen.findByText("Stored list"));
    fireEvent.click(await screen.findByRole("button", { name: "修改配置" }));
    fireEvent.click(await screen.findByRole("button", { name: /^目标与筛选/ }));
    // The Campaign keeps its own strategy card, and the option follows the stored Campaign's BD.
    const title = i18n.t("ecommerce.affiliateCampaign.strategyRuleTitle");
    expect(
      (await screen.findAllByText(title)).some((node) => node.closest('button[role="radio"]')),
    ).toBe(true);
    const checkbox = (await screen.findByLabelText(EXCLUDE)) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
  });

  it("follows the stored Campaign's BD when an admin edits a BD's list", async () => {
    state.data = {
      ...state.data,
      affiliateCampaigns: [
        {
          ...stored,
          createdByBusinessDeveloperId: "bd-1",
          excludeOtherBusinessDevelopersCreators: false,
        },
      ],
    };
    renderCampaigns();
    fireEvent.click(await screen.findByText("Stored list"));
    fireEvent.click(await screen.findByRole("button", { name: "修改配置" }));
    // An edit opens every step in the rail.
    fireEvent.click(await screen.findByRole("button", { name: /^目标与筛选/ }));
    const checkbox = (await screen.findByLabelText(EXCLUDE)) as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
  });
});

describe("only vertical Creators", () => {
  const VERTICAL = "只找垂类达人";

  it("is shown for a search strategy, on by default, hidden for a Creator list, and goes out with a search write", async () => {
    renderCampaigns();
    await reachStepTwo();
    const checkbox = (await screen.findByLabelText(VERTICAL)) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
    expect(screen.getByText(/勾选后只用关键词找和商品同类的达人/)).toBeTruthy();

    chooseCreatorListStrategy();
    await screen.findByLabelText(CHECKBOX);
    expect(screen.queryByLabelText(VERTICAL)).toBeNull();
  });

  it("goes out with a search write, carrying the seller's choice", async () => {
    state.write.mockResolvedValue({ data: { writeAffiliateCampaign: { ...stored, id: "c-new" } } });
    renderCampaigns();
    await reachStepTwo();
    fireEvent.click(await screen.findByLabelText(VERTICAL));
    fireEvent.change(document.querySelector('input[type="email"]')!, {
      target: { value: "seller@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    fireEvent.change(await screen.findByPlaceholderText(/你好 \{\{creator_name\}\}/), {
      target: { value: "Hi {{creator_name}}" },
    });
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    expect(await screen.findByText("只找垂类达人")).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: "创建并开启" }));
    await waitFor(() => expect(state.write).toHaveBeenCalledOnce());
    expect(state.write.mock.calls[0][0].variables.input).toMatchObject({
      selectionPolicy: { strategy: "MARKETPLACE_RULES" },
      verticalCreatorsOnly: false,
    });
  });

  it("is left out of a Creator-list write", async () => {
    state.write.mockResolvedValue({ data: { writeAffiliateCampaign: { ...stored, id: "c-new" } } });
    renderCampaigns();
    await reachStepTwo();
    chooseCreatorListStrategy();
    fireEvent.change(document.querySelector('input[type="email"]')!, {
      target: { value: "seller@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    fireEvent.change(await screen.findByPlaceholderText(/你好 \{\{creator_name\}\}/), {
      target: { value: "Hi {{creator_name}}" },
    });
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    fireEvent.click(await screen.findByRole("button", { name: "创建并开启" }));
    await waitFor(() => expect(state.write).toHaveBeenCalledOnce());
    expect(state.write.mock.calls[0][0].variables.input).not.toHaveProperty("verticalCreatorsOnly");
  });

  it("loads a stored off value into an edit and shows it in the Campaign detail", async () => {
    state.data = {
      ...state.data,
      affiliateCampaigns: [
        {
          ...stored,
          id: "c-search",
          name: "Stored search",
          selectionPolicy: { strategy: "MARKETPLACE_RULES" },
          reachProtectedCreators: false,
          verticalCreatorsOnly: false,
        },
      ],
    };
    renderCampaigns();
    fireEvent.click(await screen.findByText("Stored search"));
    expect(await screen.findByText(`${VERTICAL}: 否`)).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: "修改配置" }));
    // An edit opens every step in the rail.
    fireEvent.click(await screen.findByRole("button", { name: /^目标与筛选/ }));
    const checkbox = (await screen.findByLabelText(VERTICAL)) as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
  });
});

describe("first-touch tooltips", () => {
  it("explains the invitation intro and the direct message in step 3 and in the detail", async () => {
    renderCampaigns();
    fireEvent.click(await screen.findByText("Stored list"));
    fireEvent.click(await screen.findByRole("button", { name: /查看合作邀约/ }));
    const region = await screen.findByRole("region", { name: "合作邀约介绍" });
    expect(
      within(region).getByRole("button", {
        name: /显示在 TikTok 定向合作（定邀）卡片里的介绍文字/,
      }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /查看私信首信|查看第一条私信/ }));
    const dm = await screen.findByRole("region", { name: "私信首信" });
    expect(
      within(dm).getByRole("button", { name: /单独发给达人的一条私信，在定向合作卡片之前发出/ }),
    ).toBeTruthy();
  });
});
