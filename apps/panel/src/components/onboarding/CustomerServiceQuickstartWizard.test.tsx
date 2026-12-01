// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CS_CONVERSATION_INBOX_QUERY,
  CS_CONVERSATION_MESSAGES_QUERY,
  CS_TRANSLATE_REPLY_MUTATION,
  ECOMMERCE_SEARCH_PRODUCTS_QUERY,
} from "../../api/shops-queries.js";
import { installHost, type HostAdapter, type HostCapability } from "../../host/index.js";
import panelI18n from "../../i18n/index.js";
import {
  DEMO_STORE_FIXTURE,
  getOnboardingStateSnapshot,
  resetOnboardingStateForTests,
} from "../../lib/onboarding-state.js";
import {
  CustomerServiceQuickstartWizard,
  synthesizeBusinessPrompt,
  type ApolloLikeClient,
  type QuickstartShopHandle,
} from "./CustomerServiceQuickstartWizard.js";

function installMockHost(capabilities: readonly HostCapability[] = ["channels"]) {
  const settingsStore: Record<string, string> = {};
  const update = vi.fn(async (entries: Record<string, string>) => {
    Object.assign(settingsStore, entries);
  });
  const host = {
    kind: "desktop",
    capabilities: new Set(capabilities),
    graphql: {} as HostAdapter["graphql"],
    cloud: {} as HostAdapter["cloud"],
    events: { subscribe: () => () => {} },
    auth: {} as HostAdapter["auth"],
    settings: {
      getAll: async () => ({ ...settingsStore }),
      update,
      getWorkspace: async () => null,
      saveWorkspace: async () => {},
    },
    stateFeed: "local",
  } as unknown as HostAdapter;
  installHost(host);
  return { update, settingsStore };
}

function createMockShop(overrides?: {
  enabled?: boolean;
  csDeviceId?: string | null;
  businessPrompt?: string | null;
}): {
  shop: QuickstartShopHandle;
  setCustomerServiceEnabled: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
} {
  const setCustomerServiceEnabled = vi.fn(async () => ({}));
  const update = vi.fn(async () => ({}));
  const shop: QuickstartShopHandle = {
    id: "shop-real-1",
    shopName: "Brightloom US",
    alias: "Brightloom 美区店",
    region: "US",
    services: {
      customerService: {
        enabled: overrides?.enabled ?? false,
        csDeviceId: overrides?.csDeviceId ?? null,
        businessPrompt: overrides?.businessPrompt ?? null,
      },
    },
    setCustomerServiceEnabled,
    update,
  };
  return { shop, setCustomerServiceEnabled, update };
}

describe("CustomerServiceQuickstartWizard", () => {
  beforeEach(async () => {
    resetOnboardingStateForTests();
    await panelI18n.changeLanguage("zh");
    installMockHost(["channels", "csBridge"]);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("synthesizes structured shop rules reflecting category and 3 redline settings", () => {
    const prompt = synthesizeBusinessPrompt({
      categoryLabel: "美妆个护",
      refundCap: "upTo15",
      askPhotosFirst: true,
      freezeOnThreat: true,
    });
    expect(prompt).toContain("美妆个护");
    expect(prompt).toContain("≤ $15");
    expect(prompt).toContain("照片");
    expect(prompt).toContain("1 星差评威胁");
  });

  it("auto-enables CS on a real shop, shows Seller Center conflict reminder, and saves edited businessPrompt", async () => {
    const { shop, setCustomerServiceEnabled, update } = createMockShop({ enabled: false });

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={vi.fn()}
        shop={shop}
        isDemo={false}
        myDeviceId="device-mac-1"
      />,
    );

    await waitFor(() => {
      expect(setCustomerServiceEnabled).toHaveBeenCalledWith(true, "device-mac-1");
    });

    expect(
      screen.getByText("请确认关闭 TikTok 商家后台自带机械自动回复，避免重复回复买家。"),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "3C 数码" }));
    fireEvent.click(screen.getByRole("radio", { name: "≤ $15" }));

    const promptInput = screen.getByLabelText("已为你生成店规提示词（可随时微调）") as HTMLTextAreaElement;
    expect(promptInput.value).toContain("3C 数码");
    expect(promptInput.value).toContain("≤ $15");

    fireEvent.change(promptInput, { target: { value: `${promptInput.value}\n补充：保修一年。` } });
    fireEvent.click(screen.getByRole("button", { name: "保存店规并进入下一步" }));

    await waitFor(() => {
      expect(update).toHaveBeenCalledWith({
        services: {
          customerService: {
            businessPrompt: expect.stringContaining("补充：保修一年。"),
          },
        },
      });
    });

    expect(screen.getByText("超红线后，手机一句话怎么遥控 AI 客服？")).toBeTruthy();
  });

  it("renders host-aware channel link in Step 2 and supports skipping straight to Step 3", async () => {
    const onOpenChannels = vi.fn();
    const onClose = vi.fn();
    const { shop } = createMockShop({ enabled: true });

    const { rerender } = render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={onClose}
        shop={shop}
        isDemo
        channelAccountCount={2}
        onOpenChannels={onOpenChannels}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "2. 飞书 / 微信升级指引" }));
    expect(screen.getByText("已绑定 2 个消息渠道")).toBeTruthy();

    const openBtn = screen.getByRole("button", { name: "去「渠道」绑定飞书 / 微信" });
    fireEvent.click(openBtn);
    expect(onOpenChannels).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);

    installMockHost([]);
    rerender(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={vi.fn()}
        shop={shop}
        isDemo
        onOpenChannels={onOpenChannels}
      />,
    );

    expect(screen.queryByRole("button", { name: "去「渠道」绑定飞书 / 微信" })).toBeNull();
    expect(
      screen.getByText("当前端暂不支持在此跳转渠道页，可在已升级会话列表中直接拍板处理。"),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "先跳过，直接看本店真单回复效果" }));
    expect(screen.getByText("数据来源：演示店真实美区美妆买家会话（3 条）")).toBeTruthy();
  });

  it("completes csQuickstartDone in Demo Mode, renders 3 demo dry-run threads, runs $80 simulator fallback, and saves launch mode", async () => {
    const { settingsStore } = installMockHost(["channels"]);
    const onClose = vi.fn();
    const onNotify = vi.fn();

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={onClose}
        shop={null}
        isDemo
        onNotify={onNotify}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "3. 安全演练与上线" }));

    await waitFor(() => {
      expect(getOnboardingStateSnapshot().milestones.csQuickstartDone).toBe(true);
    });

    for (const thread of DEMO_STORE_FIXTURE.csConversations) {
      expect(screen.getByText(thread.buyerMessageEn)).toBeTruthy();
      expect(screen.getByText(thread.aiReplyEn)).toBeTruthy();
    }
    expect(screen.getAllByText("安全演练模式 · 绝不外发").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "模拟一次 $80 破损索赔拦单" }));
    expect(screen.getByTestId("cs-nux-simulator-active")).toBeTruthy();
    expect(screen.getByText("已触发红线 — AI 暂停承诺金额并向你推送待拍板通知")).toBeTruthy();

    const instructionBox = screen.getByLabelText(
      "回一句中文指示（如：先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券）",
    ) as HTMLTextAreaElement;
    expect(instructionBox.value).toBe("先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券");

    fireEvent.click(screen.getByRole("button", { name: "看 AI 转译给买家的最终回复" }));
    const translatedBox = await screen.findByTestId("cs-nux-translated-reply");
    expect(translatedBox.textContent).toContain("$5 thank-you coupon");

    fireEvent.click(
      screen.getByRole("radio", { name: /全托管模式：常规咨询 24 小时自动接管，超红线转人工/ }),
    );
    fireEvent.click(screen.getByRole("button", { name: "确认上线并完成引导" }));

    await waitFor(() => {
      expect(settingsStore.onboarding_cs_launch_mode_v1).toBe("full_auto");
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onNotify).toHaveBeenCalledWith(
      "全托管模式：常规咨询 24 小时自动接管，超红线转人工",
      "success",
    );
  });

  it("queries real inbox + messages on Step 3 and translates $80 reply via CS_TRANSLATE_REPLY_MUTATION", async () => {
    const { shop } = createMockShop({ enabled: true });
    const query = vi.fn(async ({ query: doc }: { query: unknown }) => {
      if (doc === CS_CONVERSATION_INBOX_QUERY) {
        return {
          data: {
            ecommerceGetCustomerServiceInbox: {
              items: [
                {
                  shopId: "shop-real-1",
                  conversationId: "conv-101",
                  orderId: "ORD-9001",
                  buyerNickname: "Alice K.",
                  latestMessageText: "Where is my parcel?",
                },
              ],
            },
          },
        };
      }
      if (doc === CS_CONVERSATION_MESSAGES_QUERY) {
        return {
          data: {
            ecommerceGetConversationMessages: {
              items: [
                {
                  messageId: "m1",
                  text: "Where is my parcel? It has not moved.",
                  createTime: 1_700_000_000,
                  sender: { role: "BUYER", nickname: "Alice K." },
                },
                {
                  messageId: "m2",
                  text: "We are checking with logistics.",
                  createTime: 1_700_007_200,
                  sender: { role: "CUSTOMER_SERVICE", nickname: "Agent" },
                },
              ],
            },
          },
        };
      }
      return { data: {} };
    });
    const mutate = vi.fn(async ({ mutation: doc }: { mutation: unknown }) => {
      if (doc === CS_TRANSLATE_REPLY_MUTATION) {
        return {
          data: {
            translateCsReply: {
              language: "en",
              source: "TRANSLATED",
              text: "So sorry for the damage! Please send a quick photo and we will reship + send a $5 coupon.",
            },
          },
        };
      }
      return { data: {} };
    });
    const apolloClient: ApolloLikeClient = { query, mutate };

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={vi.fn()}
        shop={shop}
        isDemo={false}
        apolloClient={apolloClient}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "3. 安全演练与上线" }));

    expect(await screen.findByText("Where is my parcel? It has not moved.")).toBeTruthy();
    expect(screen.getByText("人工隔了 2 小时才回")).toBeTruthy();
    expect(query).toHaveBeenCalledWith(
      expect.objectContaining({ query: CS_CONVERSATION_INBOX_QUERY }),
    );
    expect(query).toHaveBeenCalledWith(
      expect.objectContaining({ query: CS_CONVERSATION_MESSAGES_QUERY }),
    );

    fireEvent.click(screen.getByRole("button", { name: "模拟一次 $80 破损索赔拦单" }));
    fireEvent.click(screen.getByRole("button", { name: "看 AI 转译给买家的最终回复" }));

    expect(
      await screen.findByText(
        "So sorry for the damage! Please send a quick photo and we will reship + send a $5 coupon.",
      ),
    ).toBeTruthy();
    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ mutation: CS_TRANSLATE_REPLY_MUTATION }),
    );
  });

  it("falls back to ECOMMERCE_SEARCH_PRODUCTS_QUERY and synthesizes 2 buyer questions when inbox is empty", async () => {
    const { shop } = createMockShop({ enabled: true });
    const query = vi.fn(async ({ query: doc }: { query: unknown }) => {
      if (doc === CS_CONVERSATION_INBOX_QUERY) {
        return { data: { ecommerceGetCustomerServiceInbox: { items: [] } } };
      }
      if (doc === ECOMMERCE_SEARCH_PRODUCTS_QUERY) {
        return {
          data: {
            ecommerceSearchProducts: [
              {
                productId: "p-1",
                title: "Magnetic Wireless Charger Pad",
                priceMin: "29.99",
              },
            ],
          },
        };
      }
      return { data: {} };
    });

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={vi.fn()}
        shop={shop}
        isDemo={false}
        apolloClient={{ query, mutate: vi.fn() }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "3. 安全演练与上线" }));

    expect(
      await screen.findByText(
        '收件箱暂无历史会话，已基于在售商品「Magnetic Wireless Charger Pad」模拟 2 条真实买家提问',
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'Hi! Is "Magnetic Wireless Charger Pad" in stock right now? If I order today, how fast does it ship?',
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'Hey, what happens if "Magnetic Wireless Charger Pad" arrives damaged in shipping? Can I get an instant refund?',
      ),
    ).toBeTruthy();
  });
});
