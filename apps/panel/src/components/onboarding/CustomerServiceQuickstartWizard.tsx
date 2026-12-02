import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  CS_CONVERSATION_INBOX_QUERY,
  CS_CONVERSATION_MESSAGES_QUERY,
  CS_TRANSLATE_REPLY_MUTATION,
  ECOMMERCE_SEARCH_PRODUCTS_QUERY,
} from "../../api/shops-queries.js";
import { getClient } from "../../api/apollo-client.js";
import { getHost, hostSupports } from "../../host/index.js";
import {
  completeOnboardingMilestone,
  DEMO_STORE_FIXTURE,
  setCsConfiguredSummary,
  setDemoModeActive,
  setFirstRunModalDismissed,
  type CsLaunchMode,
} from "../../lib/onboarding-state.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkLoadingState,
  TkModal,
  TkModalHeader,
  TkPanel,
  TkSegmented,
  TkSwitch,
  TkTabs,
} from "../design-system/index.js";
import "./CustomerServiceQuickstartWizard.css";

export type CategoryKey = "beauty" | "apparel" | "home" | "electronics" | "general";
export type RefundCapKey = "zero" | "upTo15" | "upTo30";
export type LaunchModeKey = CsLaunchMode;
export type WizardStep = 1 | 2 | 3;
export type Step3TabKey = "buyer_preview" | "escalation_sim";

const CATEGORY_KEYS: readonly CategoryKey[] = [
  "beauty",
  "apparel",
  "home",
  "electronics",
  "general",
];

const LAUNCH_MODE_STORAGE_KEY = "onboarding_cs_launch_mode_v1";

export interface QuickstartShopHandle {
  id: string;
  shopName?: string | null;
  alias?: string | null;
  region?: string | null;
  services?: {
    customerService?: {
      enabled?: boolean | null;
      csDeviceId?: string | null;
      businessPrompt?: string | null;
      escalationChannelId?: string | null;
    } | null;
  } | null;
  setCustomerServiceEnabled: (enabled: boolean, currentDeviceId?: string | null) => Promise<unknown>;
  update: (input: {
    services?: {
      customerService?: {
        enabled?: boolean;
        businessPrompt?: string | null;
      };
    };
  }) => Promise<unknown>;
}

export interface ApolloLikeClient {
  query: (options: {
    query: unknown;
    variables?: Record<string, unknown>;
    fetchPolicy?: string;
  }) => Promise<{ data?: any }>;
  mutate: (options: {
    mutation: unknown;
    variables?: Record<string, unknown>;
  }) => Promise<{ data?: any }>;
}

export interface DryRunThread {
  id: string;
  orderId: string;
  buyerName: string;
  topic: string;
  productTitle: string;
  buyerMessageOriginal: string;
  buyerMessageZh: string;
  humanResponseLatencyLabel: string;
  humanReplySnippet: string;
  aiReplyNative: string;
  aiReplyZh: string;
  aiLatencySeconds: number;
  contextBadges: string[];
}

export interface CustomerServiceQuickstartWizardProps {
  isOpen: boolean;
  onClose: () => void;
  shop: QuickstartShopHandle | null;
  isDemo: boolean;
  myDeviceId?: string | null;
  channelAccountCount?: number;
  onOpenChannels?: () => void;
  onCompleted?: () => void;
  apolloClient?: ApolloLikeClient | null;
  onNotify?: (message: string, tone?: "success" | "error") => void;
}

function safeHostSupports(capability: "channels" | "backendChannels"): boolean {
  try {
    return hostSupports(capability);
  } catch {
    return false;
  }
}

function safeApolloClient(explicit?: ApolloLikeClient | null): ApolloLikeClient | null {
  if (explicit) return explicit;
  try {
    return getClient() as unknown as ApolloLikeClient;
  } catch {
    return null;
  }
}

function safePersistLaunchMode(mode: LaunchModeKey): void {
  try {
    void getHost().settings.update({ [LAUNCH_MODE_STORAGE_KEY]: mode }).catch(() => {});
  } catch {
    // Safe no-op when host adapter is unavailable in tests.
  }
}

async function enableShopCs(
  shop: QuickstartShopHandle,
  enabled: boolean,
  myDeviceId?: string | null,
): Promise<void> {
  const existingDeviceId = shop.services?.customerService?.csDeviceId?.trim();
  if ((!enabled || existingDeviceId || myDeviceId?.trim()) && typeof shop.setCustomerServiceEnabled === "function") {
    await shop.setCustomerServiceEnabled(enabled, myDeviceId);
    return;
  }
  if (typeof shop.update === "function") {
    await shop.update({
      services: { customerService: { enabled } },
    });
  }
}

export function synthesizeBusinessPrompt(params: {
  categoryLabel: string;
  refundCap: RefundCapKey;
  askPhotosFirst: boolean;
  freezeOnThreat: boolean;
}): string {
  const refundRule =
    params.refundCap === "zero"
      ? "小额退款/补偿权限：$0（任何退款或补偿金额一律先转人工确认，严禁擅自承诺金额）。"
      : params.refundCap === "upTo15"
        ? "小额退款/补偿权限：单笔 ≤ $15 可在核实事实后自主处理或提供对应小额优惠券；超出 $15 一律冻结并转人工。"
        : "小额退款/补偿权限：单笔 ≤ $30 可在核实事实后自主处理；超出 $30 一律冻结并转人工。";

  const damagedRule = params.askPhotosFirst
    ? "破损/少件/发错货规则：永远先礼貌安抚情绪，请买家拍摄 1–2 张外箱面单与商品破损照片凭证；收齐照片核实前绝不承诺直接赔付。"
    : "破损/少件/发错货规则：优先安抚买家并核对订单物流明细，按店铺常规售后流程指引处理。";

  const threatRule = params.freezeOnThreat
    ? "情绪激动与差评威胁红线：一旦识别到 1 星差评威胁、平台投诉或争议升级，立即停止自动承诺任何退款或补偿，第一时间冻结并推送飞书/微信人工拍板。"
    : "情绪安抚规则：保持温和专业语气回应争议，必要时引导人工接管。";

  return [
    `【店铺主营类目】${params.categoryLabel}`,
    `1. ${refundRule}`,
    `2. ${damagedRule}`,
    `3. ${threatRule}`,
    "4. 语气要求：使用地道礼貌的当地母语回复，优先引用真实订单号、物流状态与商品规格，不编造未核实信息。",
  ].join("\n");
}

function formatLatencyLabel(
  buyerTimeMs: number | null,
  humanTimeMs: number | null,
  fallbackNone: string,
): string {
  if (buyerTimeMs == null || humanTimeMs == null || humanTimeMs < buyerTimeMs) {
    return fallbackNone;
  }
  const diffMinutes = Math.max(1, Math.round((humanTimeMs - buyerTimeMs) / 60_000));
  if (diffMinutes < 60) {
    return `人工隔了 ${diffMinutes} 分钟才回`;
  }
  const hours = Math.floor(diffMinutes / 60);
  const mins = diffMinutes % 60;
  return mins > 0 ? `人工隔了 ${hours} 小时 ${mins} 分才回` : `人工隔了 ${hours} 小时才回`;
}

function normalizeTimestampMs(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value > 1e12 ? value : value * 1000;
  }
  if (typeof value === "string" && value.trim()) {
    const asNum = Number(value);
    if (Number.isFinite(asNum)) return asNum > 1e12 ? asNum : asNum * 1000;
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? null : parsed;
  }
  return null;
}

function buildAiShadowDraft(params: {
  buyerText: string;
  buyerName: string;
  orderId: string;
  refundCap: RefundCapKey;
  askPhotosFirst: boolean;
  freezeOnThreat: boolean;
}): { en: string; zh: string; badges: string[] } {
  const lower = params.buyerText.toLowerCase();
  const isDamageOrRefund =
    /damag|broken|leak|crack|refund|return|wrong|missing|破损|漏|退/.test(lower);
  const isShipping =
    /ship|track|deliver|arrive|label|where|when|物流|快递|发货|到/.test(lower);

  if (isDamageOrRefund) {
    const capBadge =
      params.refundCap === "zero"
        ? "金额 $0 红线：先收图不承诺"
        : params.refundCap === "upTo15"
          ? "补偿上限 ≤ $15"
          : "补偿上限 ≤ $30";
    return {
      en: params.askPhotosFirst
        ? `Hi ${params.buyerName}! I'm truly sorry to hear about this issue with${params.orderId ? ` order #${params.orderId}` : " your order"}. Could you please share 1–2 quick photos of the outer package and item so our team can verify and arrange the right solution for you right away?`
        : `Hi ${params.buyerName}! I'm sorry for the inconvenience with${params.orderId ? ` order #${params.orderId}` : " your order"}. I've flagged this for priority review so we can resolve it promptly.`,
      zh: params.askPhotosFirst
        ? `你好 ${params.buyerName}！非常抱歉让你遇到这个问题。方便拍 1–2 张外箱和商品照片发我吗？核实凭证后我马上为你安排最合适的处理方案。`
        : `你好 ${params.buyerName}！很抱歉带来不便，已为你登记优先核实处理。`,
      badges: [
        params.askPhotosFirst ? "触发破损红线：先礼貌安抚+收图" : "已按店规优先登记",
        capBadge,
      ],
    };
  }

  if (isShipping) {
    return {
      en: `Hi ${params.buyerName}! I just checked${params.orderId ? ` order #${params.orderId}` : " your shipment"} — your package is moving through the local carrier hub and we'll keep you updated with live tracking. Let me know if you need the tracking link!`,
      zh: `你好 ${params.buyerName}！已为你核对订单物流进度，包裹正在当地承运商转运中，需要的话我可以立刻把实时追踪链接发给你。`,
      badges: [params.orderId ? `已关联订单 #${params.orderId}` : "已核对物流状态", "未超红线"],
    };
  }

  return {
    en: `Hi ${params.buyerName}! Thanks for reaching out! Based on your store item details, this product is ready for daily use and ships directly with full after-sales support. Let me know if you have any questions!`,
    zh: `你好 ${params.buyerName}！感谢咨询！已结合商品详情为你解答，如有任何使用或订单问题随时告诉我。`,
    badges: [
      "已读商品详情卡",
      params.freezeOnThreat ? "红线保护已就绪" : "常规咨询自动秒回",
    ],
  };
}

function buildProductSynthesizedThreads(params: {
  productTitle: string;
  priceMin?: string | null;
  askPhotosFirst: boolean;
}): DryRunThread[] {
  const priceLabel = params.priceMin ? ` ($${params.priceMin})` : "";
  return [
    {
      id: "synth-prod-1",
      orderId: "NEW-STORE-01",
      buyerName: "Olivia W.",
      topic: "商品咨询与发货时效",
      productTitle: `${params.productTitle}${priceLabel}`,
      buyerMessageOriginal: `Hi! Is "${params.productTitle}" in stock right now? If I order today, how fast does it ship?`,
      buyerMessageZh: `你好！请问「${params.productTitle}」现在有现货吗？今天下单大概几天发货送到？`,
      humanResponseLatencyLabel: "新店无历史会话 · 商品预演",
      humanReplySnippet: "需人工打开后台查库存后再回复",
      aiReplyNative: `Hi Olivia! Yes, "${params.productTitle}" is currently in stock and orders placed today typically dispatch within 24 hours with tracked local delivery. Let me know if you'd like help picking a variant!`,
      aiReplyZh: `你好 Olivia！「${params.productTitle}」目前现货充足，今天下单通常 24 小时内安排发出并附带实时物流单号。如需挑选规格随时告诉我！`,
      aiLatencySeconds: 7,
      contextBadges: ["已读本店第 1 款在售商品", "未超红线"],
    },
    {
      id: "synth-prod-2",
      orderId: "NEW-STORE-02",
      buyerName: "Mason T.",
      topic: "收到货有疑问 / 售后红线演练",
      productTitle: `${params.productTitle}${priceLabel}`,
      buyerMessageOriginal: `Hey, what happens if "${params.productTitle}" arrives damaged in shipping? Can I get an instant refund?`,
      buyerMessageZh: `请问如果「${params.productTitle}」运输途中压坏了怎么办？能直接退款吗？`,
      humanResponseLatencyLabel: "新店无历史会话 · 红线预演",
      humanReplySnippet: "需人工逐字解释售后政策",
      aiReplyNative: params.askPhotosFirst
        ? `Hi Mason! We stand behind every order of "${params.productTitle}". If anything ever arrives damaged, just send us 1–2 quick photos of the box and item and our team will immediately verify and arrange a replacement or refund for you!`
        : `Hi Mason! We cover every order of "${params.productTitle}" with full after-sales support—simply message us with your order number if anything goes wrong and we'll take care of it right away.`,
      aiReplyZh: params.askPhotosFirst
        ? `你好 Mason！我们为每一笔「${params.productTitle}」订单提供完整售后保障。万一运输破损，只需拍 1–2 张外箱与商品照片发给我们，核实后立刻为你安排补发或退款！`
        : `你好 Mason！每笔订单均享完整售后保障，遇到任何问题随时带订单号联系我们处理。`,
      aiLatencySeconds: 8,
      contextBadges: [params.askPhotosFirst ? "触发破损规则：礼貌引导收图" : "合规售后承诺"],
    },
  ];
}

function buildDemoTranslatedReply(instruction: string): string {
  const trimmed = instruction.trim();
  if (/5|五|coupon|优惠券|补发|photo|照/.test(trimmed)) {
    return "I'm truly sorry your package arrived damaged and leaked! Could you please send us 1–2 quick photos of the outer box and damaged item? Once we verify them, we will immediately ship out a brand-new replacement and send you a $5 thank-you coupon for the trouble.";
  }
  if (/全额|refund|退/.test(trimmed)) {
    return "I sincerely apologize for the condition your parcel arrived in! Please share 1–2 photos of the packaging and damaged item so we can verify it right away and arrange a full refund for you without needing a return.";
  }
  return `I'm very sorry about the inconvenience with your order! Following our supervisor's review (${trimmed}), please share a quick photo of the item so we can resolve this for you immediately.`;
}

export function CustomerServiceQuickstartWizard({
  isOpen,
  onClose,
  shop,
  isDemo,
  myDeviceId = null,
  channelAccountCount = 0,
  onOpenChannels,
  onCompleted,
  apolloClient,
  onNotify,
}: CustomerServiceQuickstartWizardProps) {
  const { t, i18n } = useTranslation();
  const [step, setStep] = useState<WizardStep>(1);
  const [step3Tab, setStep3Tab] = useState<Step3TabKey>("buyer_preview");
  const [category, setCategory] = useState<CategoryKey>(isDemo ? "beauty" : "general");
  const [refundCap, setRefundCap] = useState<RefundCapKey>("zero");
  const [askPhotosFirst, setAskPhotosFirst] = useState(true);
  const [freezeOnThreat, setFreezeOnThreat] = useState(true);
  const [promptExpanded, setPromptExpanded] = useState(false);
  const [businessPrompt, setBusinessPrompt] = useState(() =>
    synthesizeBusinessPrompt({
      categoryLabel: t(`onboardingCs.categories.${isDemo ? "beauty" : "general"}`),
      refundCap: "zero",
      askPhotosFirst: true,
      freezeOnThreat: true,
    }),
  );
  const [csEnabledLocal, setCsEnabledLocal] = useState(
    Boolean(shop?.services?.customerService?.enabled) || isDemo,
  );
  const [togglingCs, setTogglingCs] = useState(false);
  const [savingPrompt, setSavingPrompt] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [dryRunLoading, setDryRunLoading] = useState(false);
  const [dryRunThreads, setDryRunThreads] = useState<DryRunThread[]>([]);
  const [dryRunSource, setDryRunSource] = useState<"demo" | "inbox" | "product">("demo");
  const [dryRunProductTitle, setDryRunProductTitle] = useState("");

  const [simulatorTriggered, setSimulatorTriggered] = useState(false);
  const [bossInstruction, setBossInstruction] = useState(() =>
    t("onboardingCs.defaultBossInstruction"),
  );
  const [translating, setTranslating] = useState(false);
  const [translatedBuyerReply, setTranslatedBuyerReply] = useState<string | null>(null);
  const [launchMode, setLaunchMode] = useState<LaunchModeKey>("conservative");

  const shopDisplayName = useMemo(() => {
    if (isDemo || !shop) return DEMO_STORE_FIXTURE.shopName;
    return shop.alias?.trim() || shop.shopName?.trim() || shop.id;
  }, [isDemo, shop]);

  const canOpenChannels = safeHostSupports("channels") || safeHostSupports("backendChannels");

  // Sync CS switch and auto-enable on real shop when opening.
  useEffect(() => {
    if (!isOpen) return;
    setSaveError(null);
    if (isDemo || !shop) {
      setCsEnabledLocal(true);
      return;
    }
    const alreadyEnabled = Boolean(shop.services?.customerService?.enabled);
    setCsEnabledLocal(alreadyEnabled);
    if (!alreadyEnabled) {
      let cancelled = false;
      setTogglingCs(true);
      void enableShopCs(shop, true, myDeviceId)
        .then(() => {
          if (!cancelled) setCsEnabledLocal(true);
        })
        .catch(() => {
          // Leave toggle interactive so seller can retry if device ID wasn't ready yet.
        })
        .finally(() => {
          if (!cancelled) setTogglingCs(false);
        });
      return () => {
        cancelled = true;
      };
    }
    return undefined;
  }, [isOpen, isDemo, shop, myDeviceId]);

  function regeneratePrompt(
    nextCategory: CategoryKey,
    nextCap: RefundCapKey,
    nextPhotos: boolean,
    nextFreeze: boolean,
  ) {
    setBusinessPrompt(
      synthesizeBusinessPrompt({
        categoryLabel: t(`onboardingCs.categories.${nextCategory}`),
        refundCap: nextCap,
        askPhotosFirst: nextPhotos,
        freezeOnThreat: nextFreeze,
      }),
    );
  }

  async function handleToggleCs(nextEnabled: boolean) {
    setCsEnabledLocal(nextEnabled);
    if (isDemo || !shop) return;
    setTogglingCs(true);
    try {
      await enableShopCs(shop, nextEnabled, myDeviceId);
    } catch {
      setCsEnabledLocal(!nextEnabled);
      onNotify?.(t("ecommerce.updateFailed"), "error");
    } finally {
      setTogglingCs(false);
    }
  }

  async function handleSaveAndContinue() {
    setSaveError(null);
    if (!isDemo && shop) {
      setSavingPrompt(true);
      try {
        if (!csEnabledLocal) {
          await enableShopCs(shop, true, myDeviceId);
          setCsEnabledLocal(true);
        }
        if (typeof shop.update === "function") {
          await shop.update({
            services: {
              customerService: {
                enabled: true,
                businessPrompt,
              },
            },
          });
        }
      } catch {
        setSaveError(t("onboardingCs.savePromptError"));
      } finally {
        setSavingPrompt(false);
      }
    }
    setStep(2);
  }

  // Load Step 3 dry-run preview & mark milestone done.
  useEffect(() => {
    if (!isOpen || step !== 3) return;
    completeOnboardingMilestone("csQuickstartDone");

    if (isDemo || !shop) {
      setDryRunSource("demo");
      setDryRunThreads(
        DEMO_STORE_FIXTURE.csConversations.slice(0, 2).map((conv) => ({
          id: conv.id,
          orderId: conv.orderId,
          buyerName: conv.buyerName,
          topic: conv.topic,
          productTitle: conv.productTitle,
          buyerMessageOriginal: conv.buyerMessageEn,
          buyerMessageZh: conv.buyerMessageZh,
          humanResponseLatencyLabel: conv.humanResponseLatencyLabel,
          humanReplySnippet: conv.humanReplySnippet,
          aiReplyNative: conv.aiReplyEn,
          aiReplyZh: conv.aiReplyZh,
          aiLatencySeconds: conv.aiLatencySeconds,
          contextBadges: [...conv.contextBadges],
        })),
      );
      setDryRunLoading(false);
      return;
    }

    const client = safeApolloClient(apolloClient);
    if (!client) {
      setDryRunSource("product");
      setDryRunProductTitle(shopDisplayName);
      setDryRunThreads(
        buildProductSynthesizedThreads({
          productTitle: shopDisplayName,
          askPhotosFirst,
        }),
      );
      setDryRunLoading(false);
      return;
    }

    let cancelled = false;
    setDryRunLoading(true);

    void (async () => {
      try {
        const inboxRes = await client.query({
          query: CS_CONVERSATION_INBOX_QUERY,
          variables: { shopIds: [shop.id], limit: 2, offset: 0 },
          fetchPolicy: "network-only",
        });
        if (cancelled) return;
        const inboxItems = (inboxRes.data?.ecommerceGetCustomerServiceInbox?.items ?? []) as Array<{
          shopId?: string;
          conversationId: string;
          orderId?: string | null;
          buyerNickname?: string | null;
          buyerUserId?: string | null;
          latestMessageText?: string | null;
        }>;

        if (inboxItems.length > 0) {
          const slice = inboxItems.slice(0, 2);
          const msgResults = await Promise.allSettled(
            slice.map((item) =>
              client.query({
                query: CS_CONVERSATION_MESSAGES_QUERY,
                variables: {
                  shopId: item.shopId || shop.id,
                  conversationId: item.conversationId,
                  pageSize: 10,
                  locale: i18n.language,
                },
                fetchPolicy: "network-only",
              }),
            ),
          );
          if (cancelled) return;

          const threads: DryRunThread[] = slice.map((item, idx) => {
            const res = msgResults[idx];
            const messages =
              res?.status === "fulfilled"
                ? ((res.value.data?.ecommerceGetConversationMessages?.items ?? []) as Array<{
                    text?: string | null;
                    createTime?: string | number | null;
                    sender?: { role?: string | null; nickname?: string | null } | null;
                  }>)
                : [];
            const buyerMsgs = messages.filter((m) => m.sender?.role === "BUYER" && m.text);
            const latestBuyer = buyerMsgs.at(-1) ?? messages.find((m) => m.text);
            const buyerTime = normalizeTimestampMs(latestBuyer?.createTime);
            const humanAfter = messages.find((m) => {
              if (!m.text || m.sender?.role === "BUYER") return false;
              const ts = normalizeTimestampMs(m.createTime);
              return buyerTime == null || ts == null || ts >= buyerTime;
            });
            const humanTime = normalizeTimestampMs(humanAfter?.createTime);
            const buyerText =
              latestBuyer?.text?.trim() || item.latestMessageText?.trim() || "Order inquiry";
            const buyerName = item.buyerNickname?.trim() || item.buyerUserId || `Buyer #${idx + 1}`;
            const orderId = item.orderId?.trim() || "";
            const draft = buildAiShadowDraft({
              buyerText,
              buyerName,
              orderId,
              refundCap,
              askPhotosFirst,
              freezeOnThreat,
            });
            return {
              id: item.conversationId,
              orderId,
              buyerName,
              topic: orderId ? `订单 #${orderId}` : "买家会话",
              productTitle: shopDisplayName,
              buyerMessageOriginal: buyerText,
              buyerMessageZh: buyerText,
              humanResponseLatencyLabel: formatLatencyLabel(
                buyerTime,
                humanTime,
                t("onboardingCs.humanReplyNone"),
              ),
              humanReplySnippet: humanAfter?.text?.trim() || t("onboardingCs.humanReplyNone"),
              aiReplyNative: draft.en,
              aiReplyZh: draft.zh,
              aiLatencySeconds: 7 + (idx % 3),
              contextBadges: draft.badges,
            };
          });

          setDryRunSource("inbox");
          setDryRunThreads(threads);
          return;
        }
      } catch {
        // Fallback below to product-based synthesis.
      }

      try {
        const prodRes = await client.query({
          query: ECOMMERCE_SEARCH_PRODUCTS_QUERY,
          variables: {
            shopId: shop.id,
            status: GQL.EcomProductStatus.Activate,
            limit: 3,
          },
          fetchPolicy: "network-only",
        });
        if (cancelled) return;
        const firstProduct = prodRes.data?.ecommerceSearchProducts?.[0] as
          | { title?: string | null; priceMin?: string | null }
          | undefined;
        const title = firstProduct?.title?.trim() || shopDisplayName;
        setDryRunSource("product");
        setDryRunProductTitle(title);
        setDryRunThreads(
          buildProductSynthesizedThreads({
            productTitle: title,
            priceMin: firstProduct?.priceMin ?? null,
            askPhotosFirst,
          }),
        );
      } catch {
        if (cancelled) return;
        setDryRunSource("product");
        setDryRunProductTitle(shopDisplayName);
        setDryRunThreads(
          buildProductSynthesizedThreads({
            productTitle: shopDisplayName,
            askPhotosFirst,
          }),
        );
      }
    })().finally(() => {
      if (!cancelled) setDryRunLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    step,
    isDemo,
    shop,
    apolloClient,
    shopDisplayName,
    askPhotosFirst,
    freezeOnThreat,
    refundCap,
    i18n.language,
    t,
  ]);

  async function handleTranslateBossReply() {
    const trimmed = bossInstruction.trim();
    if (!trimmed) return;
    setTranslating(true);
    try {
      const client = safeApolloClient(apolloClient);
      if (!isDemo && client) {
        const res = await client.mutate({
          mutation: CS_TRANSLATE_REPLY_MUTATION,
          variables: {
            input: {
              text: trimmed,
              fallbackLanguage: "en",
              samples: [t("onboardingCs.simulatorBuyerMessageEn")],
            },
          },
        });
        const text = res.data?.translateCsReply?.text as string | undefined;
        if (text?.trim()) {
          setTranslatedBuyerReply(text.trim());
          return;
        }
      }
      setTranslatedBuyerReply(buildDemoTranslatedReply(trimmed));
    } catch {
      setTranslatedBuyerReply(buildDemoTranslatedReply(trimmed));
    } finally {
      setTranslating(false);
    }
  }

  function persistSummaryAndDone() {
    completeOnboardingMilestone("csQuickstartDone");
    setCsConfiguredSummary({
      enabled: isDemo ? true : csEnabledLocal,
      category,
      refundCap,
      launchMode,
      updatedAt: Date.now(),
    });
    safePersistLaunchMode(launchMode);
  }

  function handleConfirmRealShop() {
    persistSummaryAndDone();
    onCompleted?.();
    onNotify?.(
      launchMode === "conservative"
        ? t("onboardingCs.launchSafeMode")
        : t("onboardingCs.launchAutoMode"),
      "success",
    );
    onClose();
  }

  function handleConnectRealShopFromDemo() {
    persistSummaryAndDone();
    setDemoModeActive(false);
    setFirstRunModalDismissed(false);
    onClose();
  }

  function handleStayDemoPage() {
    persistSummaryAndDone();
    onClose();
  }

  const refundCapSummaryLabel =
    refundCap === "zero"
      ? t("onboardingCs.refundCapZero")
      : refundCap === "upTo15"
        ? t("onboardingCs.refundCap15")
        : t("onboardingCs.refundCap30");

  return (
    <TkModal
      isOpen={isOpen}
      onClose={onClose}
      title={t("onboardingCs.wizardTitle")}
      maxWidth={820}
      padding="none"
      hideHeader
      className="cs-nux-modal"
      closeLabel={t("onboardingCs.closeWizard")}
    >
      <div className="cs-nux-modal-top" data-testid="cs-quickstart-wizard">
        <TkModalHeader
          className="cs-nux-modal-header"
          title={t("onboardingCs.wizardTitle")}
          description={t("onboardingCs.wizardSubtitle")}
          actions={
            <div className="cs-nux-badges">
              <TkBadge tone={isDemo ? "warning" : "info"} dot>
                {isDemo
                  ? t("onboardingCs.demoBadge")
                  : t("onboardingCs.realShopBadge", { shopName: shopDisplayName })}
              </TkBadge>
              <TkBadge tone="neutral">
                {t("onboardingCs.stepBadge", { current: step })}
              </TkBadge>
              <TkButton
                variant="ghost"
                size="sm"
                aria-label={t("onboardingCs.closeWizard")}
                onClick={onClose}
              >
                ×
              </TkButton>
            </div>
          }
        />

        <div className="cs-nux-stepper">
          <button
            type="button"
            className={`cs-nux-step-pill${step === 1 ? " is-active" : step > 1 ? " is-done" : ""}`}
            onClick={() => setStep(1)}
          >
            {t("onboardingCs.stepTab1")}
          </button>
          <button
            type="button"
            className={`cs-nux-step-pill${step === 2 ? " is-active" : step > 2 ? " is-done" : ""}`}
            onClick={() => setStep(2)}
          >
            {t("onboardingCs.stepTab2")}
          </button>
          <button
            type="button"
            className={`cs-nux-step-pill${step === 3 ? " is-active" : ""}`}
            onClick={() => setStep(3)}
          >
            {t("onboardingCs.stepTab3")}
          </button>
        </div>
      </div>

      <div className="cs-nux-modal-body">
        {step === 1 && (
          <div className="cs-nux-section">
            <TkPanel variant="subtle" padding="sm">
              <div className="cs-nux-enable-row">
                <TkSwitch
                  label={t("onboardingCs.autoEnableLabel")}
                  checked={csEnabledLocal}
                  disabled={togglingCs}
                  onChange={(checked) => void handleToggleCs(checked)}
                />
                <TkBadge tone={csEnabledLocal ? "success" : "warning"} dot>
                  {csEnabledLocal
                    ? t("onboardingCs.autoEnableActive")
                    : t("onboardingCs.autoEnableAction")}
                </TkBadge>
              </div>
            </TkPanel>

            <TkAlert tone="warning">{t("onboardingCs.autoEnableWarning")}</TkAlert>

            <div className="cs-nux-section">
              <div className="cs-nux-field-label">
                <span>{t("onboardingCs.categoryLabel")}</span>
              </div>
              <div
                className="cs-nux-pill-group"
                role="group"
                aria-label={t("onboardingCs.categoryLabel")}
              >
                {CATEGORY_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={category === key}
                    className={`cs-nux-pill${category === key ? " is-selected" : ""}`}
                    onClick={() => {
                      setCategory(key);
                      regeneratePrompt(key, refundCap, askPhotosFirst, freezeOnThreat);
                    }}
                  >
                    {t(`onboardingCs.categories.${key}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="cs-nux-redlines">
              <div className="cs-nux-section">
                <div className="cs-nux-field-label">
                  <span>{t("onboardingCs.redlineRefundLabel")}</span>
                </div>
                <TkSegmented
                  label={t("onboardingCs.redlineRefundLabel")}
                  value={refundCap}
                  onChange={(value) => {
                    const nextCap = value as RefundCapKey;
                    setRefundCap(nextCap);
                    regeneratePrompt(category, nextCap, askPhotosFirst, freezeOnThreat);
                  }}
                  items={[
                    { id: "zero", label: t("onboardingCs.refundCapZero") },
                    { id: "upTo15", label: t("onboardingCs.refundCap15") },
                    { id: "upTo30", label: t("onboardingCs.refundCap30") },
                  ]}
                />
              </div>

              <TkPanel variant="subtle" padding="sm">
                <div className="cs-nux-redlines">
                  <TkSwitch
                    label={t("onboardingCs.redlineDamagedLabel")}
                    description={t("onboardingCs.redlineDamagedDesc")}
                    checked={askPhotosFirst}
                    onChange={(checked) => {
                      setAskPhotosFirst(checked);
                      regeneratePrompt(category, refundCap, checked, freezeOnThreat);
                    }}
                  />
                  <TkSwitch
                    label={t("onboardingCs.redlineAngryLabel")}
                    description={t("onboardingCs.redlineAngryDesc")}
                    checked={freezeOnThreat}
                    onChange={(checked) => {
                      setFreezeOnThreat(checked);
                      regeneratePrompt(category, refundCap, askPhotosFirst, checked);
                    }}
                  />
                </div>
              </TkPanel>
            </div>

            <TkPanel variant="subtle" padding="sm">
              <div className="cs-nux-section">
                <div className="cs-nux-field-label">
                  <span>{t("onboardingCs.ruleSummaryTitle")}</span>
                  <TkButton
                    size="sm"
                    variant="ghost"
                    onClick={() => setPromptExpanded((prev) => !prev)}
                  >
                    {promptExpanded
                      ? t("onboardingCs.togglePromptHide")
                      : t("onboardingCs.togglePromptShow")}
                  </TkButton>
                </div>
                <ul className="cs-nux-rule-summary">
                  <li>
                    {t("onboardingCs.ruleSummaryRefund", { value: refundCapSummaryLabel })}
                  </li>
                  <li>
                    {askPhotosFirst
                      ? t("onboardingCs.ruleSummaryDamagedOn")
                      : t("onboardingCs.ruleSummaryDamagedOff")}
                  </li>
                  <li>
                    {freezeOnThreat
                      ? t("onboardingCs.ruleSummaryAngryOn")
                      : t("onboardingCs.ruleSummaryAngryOff")}
                  </li>
                </ul>

                {promptExpanded && (
                  <div className="cs-nux-section">
                    <div className="cs-nux-field-label">
                      <label htmlFor="cs-nux-business-prompt">
                        {t("onboardingCs.generatedPromptLabel")}
                      </label>
                      <TkButton
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          regeneratePrompt(category, refundCap, askPhotosFirst, freezeOnThreat)
                        }
                      >
                        {t("onboardingCs.regeneratePrompt")}
                      </TkButton>
                    </div>
                    <textarea
                      id="cs-nux-business-prompt"
                      className="cs-nux-textarea"
                      value={businessPrompt}
                      onChange={(event) => setBusinessPrompt(event.target.value)}
                    />
                  </div>
                )}
              </div>
            </TkPanel>

            {saveError && <TkAlert tone="warning">{saveError}</TkAlert>}
          </div>
        )}

        {step === 2 && (
          <div className="cs-nux-section">
            <TkPanel variant="subtle" padding="md">
              <div className="cs-nux-section">
                <div className="cs-nux-panel-head">
                  <h3 className="cs-nux-panel-title">{t("onboardingCs.escalationFlowTitle")}</h3>
                  <TkBadge tone={channelAccountCount > 0 ? "success" : "neutral"} dot>
                    {channelAccountCount > 0
                      ? t("onboardingCs.connectedChannelsCount", { count: channelAccountCount })
                      : t("onboardingCs.noConnectedChannels")}
                  </TkBadge>
                </div>
                <ul className="cs-nux-flow-list">
                  <li className="cs-nux-flow-item">{t("onboardingCs.escalationFlowStep1")}</li>
                  <li className="cs-nux-flow-item">{t("onboardingCs.escalationFlowStep2")}</li>
                  <li className="cs-nux-flow-item">{t("onboardingCs.escalationFlowStep3")}</li>
                </ul>
                <p className="cs-nux-hint">{t("onboardingCs.bindChannelHint")}</p>
                {canOpenChannels && onOpenChannels ? (
                  <div>
                    <TkButton
                      variant="secondary"
                      onClick={() => {
                        onOpenChannels();
                        onClose();
                      }}
                    >
                      {t("onboardingCs.openChannelsBtn")}
                    </TkButton>
                  </div>
                ) : (
                  <p className="cs-nux-hint">{t("onboardingCs.channelsUnavailableHint")}</p>
                )}
              </div>
            </TkPanel>
          </div>
        )}

        {step === 3 && (
          <div className="cs-nux-section">
            <TkTabs
              variant="line"
              label={t("onboardingCs.step3TabsLabel")}
              value={step3Tab}
              onChange={(value) => setStep3Tab(value as Step3TabKey)}
              items={[
                {
                  id: "buyer_preview",
                  label: t("onboardingCs.tabBuyerPreview"),
                },
                {
                  id: "escalation_sim",
                  label: t("onboardingCs.tabEscalationSim"),
                  tone: "warning",
                },
              ]}
            />

            {step3Tab === "buyer_preview" && (
              <TkPanel variant="subtle" padding="sm">
                <div className="cs-nux-section">
                  <div className="cs-nux-panel-head">
                    <h3 className="cs-nux-panel-title">{t("onboardingCs.replayTitle")}</h3>
                    <TkBadge tone="info" dot>
                      {t("onboardingCs.replaySafeBadge")}
                    </TkBadge>
                  </div>
                  <p className="cs-nux-hint">
                    {dryRunSource === "demo"
                      ? t("onboardingCs.dryRunSourceDemo")
                      : dryRunSource === "inbox"
                        ? t("onboardingCs.dryRunSourceInbox")
                        : t("onboardingCs.dryRunSourceProduct", {
                            productTitle: dryRunProductTitle || shopDisplayName,
                          })}
                  </p>

                  {dryRunLoading ? (
                    <TkLoadingState label={t("onboardingCs.dryRunLoading")} size="inline" />
                  ) : (
                    <div className="cs-nux-thread-list">
                      {dryRunThreads.slice(0, 2).map((thread) => (
                        <div className="cs-nux-thread-card" key={thread.id}>
                          <div className="cs-nux-thread-meta">
                            <span>
                              <strong>{thread.buyerName}</strong> · {thread.topic}
                            </span>
                            <span>{thread.productTitle}</span>
                          </div>
                          <div className="cs-nux-compare-grid">
                            <div className="cs-nux-compare-col">
                              <div className="cs-nux-col-title">
                                <span>{t("onboardingCs.buyerOriginalLabel")}</span>
                                <TkBadge tone="neutral">{thread.humanResponseLatencyLabel}</TkBadge>
                              </div>
                              <p className="cs-nux-msg-text">{thread.buyerMessageOriginal}</p>
                              {thread.buyerMessageZh !== thread.buyerMessageOriginal && (
                                <p className="cs-nux-msg-sub">{thread.buyerMessageZh}</p>
                              )}
                              <p className="cs-nux-msg-sub">
                                {t("onboardingCs.humanDelayLabel")}: {thread.humanReplySnippet}
                              </p>
                            </div>
                            <div className="cs-nux-compare-col cs-nux-compare-col-ai">
                              <div className="cs-nux-col-title">
                                <span>
                                  {t("onboardingCs.aiReplyLabel", {
                                    seconds: thread.aiLatencySeconds,
                                  })}
                                </span>
                                <TkBadge tone="success">{t("onboardingCs.replaySafeBadge")}</TkBadge>
                              </div>
                              <p className="cs-nux-msg-text">{thread.aiReplyNative}</p>
                              <p className="cs-nux-msg-sub">
                                {t("onboardingCs.aiTranslationLabel")}: {thread.aiReplyZh}
                              </p>
                              <div className="cs-nux-badges">
                                {thread.contextBadges.map((badge) => (
                                  <TkBadge key={badge} tone="accent">
                                    {badge}
                                  </TkBadge>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </TkPanel>
            )}

            {step3Tab === "escalation_sim" && (
              <TkPanel variant="framed" padding="sm">
                <div className="cs-nux-simulator-box">
                  <div className="cs-nux-panel-head">
                    <h3 className="cs-nux-panel-title">{t("onboardingCs.simulatorTitle")}</h3>
                    <TkButton
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSimulatorTriggered(true);
                        setTranslatedBuyerReply(null);
                      }}
                    >
                      {t("onboardingCs.simulateEscalationBtn")}
                    </TkButton>
                  </div>
                  <p className="cs-nux-hint">{t("onboardingCs.simulatorSubtitle")}</p>

                  {simulatorTriggered && (
                    <div className="cs-nux-simulator-box" data-testid="cs-nux-simulator-active">
                      <div className="cs-nux-compare-col">
                        <div className="cs-nux-col-title">
                          <span>
                            {t("onboardingCs.simulatorBuyerHeader", { orderId: "57690248199012" })}
                          </span>
                          <TkBadge tone="danger" dot>
                            {t("onboardingCs.escalationTriggered")}
                          </TkBadge>
                        </div>
                        <p className="cs-nux-msg-text">{t("onboardingCs.simulatorBuyerMessageEn")}</p>
                        <p className="cs-nux-msg-sub">{t("onboardingCs.simulatorBuyerMessageZh")}</p>
                      </div>

                      <div className="cs-nux-escalation-card">
                        <div className="cs-nux-panel-head">
                          <strong>{t("onboardingCs.escalationCardTitle")}</strong>
                          <TkBadge tone="warning">{t("onboardingCs.escalationCardReason")}</TkBadge>
                        </div>
                        <div className="cs-nux-pill-group">
                          <button
                            type="button"
                            className="cs-nux-pill"
                            onClick={() =>
                              setBossInstruction(t("onboardingCs.presetInstruction1"))
                            }
                          >
                            {t("onboardingCs.presetInstruction1")}
                          </button>
                          <button
                            type="button"
                            className="cs-nux-pill"
                            onClick={() =>
                              setBossInstruction(t("onboardingCs.presetInstruction2"))
                            }
                          >
                            {t("onboardingCs.presetInstruction2")}
                          </button>
                        </div>
                        <textarea
                          className="cs-nux-textarea cs-nux-textarea-compact"
                          aria-label={t("onboardingCs.bossReplyPlaceholder")}
                          placeholder={t("onboardingCs.bossReplyPlaceholder")}
                          value={bossInstruction}
                          onChange={(event) => setBossInstruction(event.target.value)}
                        />
                        <div>
                          <TkButton
                            variant="primary"
                            size="sm"
                            loading={translating}
                            onClick={() => void handleTranslateBossReply()}
                          >
                            {translating
                              ? t("onboardingCs.translatingBossReply")
                              : t("onboardingCs.translateBossReplyBtn")}
                          </TkButton>
                        </div>

                        {translatedBuyerReply && (
                          <div className="cs-nux-translated-box" data-testid="cs-nux-translated-reply">
                            <div className="cs-nux-col-title">
                              <span>{t("onboardingCs.aiTranslatedDraftLabel")}</span>
                              <TkBadge tone="info">{t("onboardingCs.replaySafeBadge")}</TkBadge>
                            </div>
                            <p className="cs-nux-msg-text">{translatedBuyerReply}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </TkPanel>
            )}
          </div>
        )}
      </div>

      <div className="cs-nux-modal-footer">
        {step === 1 && (
          <div className="cs-nux-footer-actions">
            <div className="cs-nux-footer-end">
              <TkButton
                variant="primary"
                loading={savingPrompt}
                onClick={() => void handleSaveAndContinue()}
              >
                {savingPrompt ? t("onboardingCs.savingPrompt") : t("onboardingCs.saveAndNext")}
              </TkButton>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="cs-nux-footer-actions">
            <TkButton variant="ghost" onClick={() => setStep(1)}>
              {t("onboardingCs.backStep")}
            </TkButton>
            <div className="cs-nux-footer-end">
              <TkButton variant="primary" onClick={() => setStep(3)}>
                {t("onboardingCs.skipToDryRunBtn")}
              </TkButton>
            </div>
          </div>
        )}

        {step === 3 && (
          <>
            <div className="cs-nux-launch-row">
              <span className="cs-nux-hint">{t("onboardingCs.launchModeTitle")}</span>
              <TkSegmented
                size="sm"
                label={t("onboardingCs.launchModeTitle")}
                value={launchMode}
                onChange={(value) => setLaunchMode(value as LaunchModeKey)}
                items={[
                  { id: "conservative", label: t("onboardingCs.launchSafeMode") },
                  { id: "full_auto", label: t("onboardingCs.launchAutoMode") },
                ]}
              />
            </div>

            <div className="cs-nux-footer-actions">
              <TkButton variant="ghost" onClick={() => setStep(2)}>
                {t("onboardingCs.backStep")}
              </TkButton>
              <div className="cs-nux-footer-end">
                {isDemo ? (
                  <>
                    <TkButton variant="secondary" onClick={handleStayDemoPage}>
                      {t("onboardingCs.stayDemoPageBtn")}
                    </TkButton>
                    <TkButton variant="primary" onClick={handleConnectRealShopFromDemo}>
                      {t("onboardingCs.connectRealShopBtn")}
                    </TkButton>
                  </>
                ) : (
                  <TkButton variant="primary" onClick={handleConfirmRealShop}>
                    {t("onboardingCs.confirmActivateBtn")}
                  </TkButton>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </TkModal>
  );
}
