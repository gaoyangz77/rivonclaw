import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkCluster,
  TkKbd,
  TkSegmented,
  TkSignalTrace,
  TkStreamingText,
} from "../../../components/design-system/index.js";
import { useToast } from "../../../components/Toast.js";
import { useKeyboardShortcuts } from "../../../hooks/useKeyboardShortcuts.js";

export type CustomerServiceDraftTone = "friendly" | "concise" | "empathy";
export type CustomerServiceDraftIntent = "shipping" | "damage" | "refund" | "product" | "general";

export interface CustomerServiceQuickDraft {
  intent: CustomerServiceDraftIntent;
  english: string;
  chinese: string;
}

export interface CustomerServiceQuickDraftBarProps {
  conversationKey: string;
  buyerName: string;
  latestBuyerMessage: string | null;
  orderId?: string | null;
  hasOpenEscalation?: boolean;
  onApplyToEscalation?: (draftText: string) => void;
  onCopyDraft?: (draftText: string) => Promise<void> | void;
}

const DRAFT_PULSE_MS =
  typeof import.meta !== "undefined" && import.meta.env?.MODE === "test" ? 0 : 220;

function cleanGreetingName(rawName: string): string | null {
  const trimmed = rawName.trim();
  if (!trimmed) return null;
  if (trimmed.includes("...") || /^[0-9_-]{7,}$/u.test(trimmed)) return null;
  const firstToken = trimmed.split(/\s+/u)[0] ?? trimmed;
  return firstToken.slice(0, 20);
}

function compactOrderRef(orderId: string | null | undefined): string | null {
  const trimmed = orderId?.trim();
  if (!trimmed) return null;
  return trimmed.length > 12 ? `#${trimmed.slice(-8)}` : `#${trimmed}`;
}

export function detectBuyerMessageIntent(message: string | null): CustomerServiceDraftIntent {
  const normalized = (message ?? "").toLowerCase();
  if (!normalized.trim()) return "general";
  if (
    /(damaged|broken|leak|cracked|defect|wrong item|missing|破损|漏液|损坏|错发|少发)/u.test(
      normalized,
    )
  ) {
    return "damage";
  }
  if (/(refund|return|cancel|money back|exchange|退款|退货|取消|换货)/u.test(normalized)) {
    return "refund";
  }
  if (
    /(track|shipping|shipped|deliver|delivery|where is|arrive|package|eta|late|delay|物流|发货|快递|到货)/u.test(
      normalized,
    )
  ) {
    return "shipping";
  }
  if (
    /(shade|color|size|skin|sensitive|ingredient|how to use|stock|restock|色号|尺码|肤质|成分|怎么用|补货)/u.test(
      normalized,
    )
  ) {
    return "product";
  }
  return "general";
}

export function buildCustomerServiceQuickDraft(input: {
  buyerName: string;
  latestBuyerMessage: string | null;
  orderId?: string | null;
  tone: CustomerServiceDraftTone;
}): CustomerServiceQuickDraft {
  const name = cleanGreetingName(input.buyerName);
  const greetingEn = name ? `Hi ${name}` : "Hi there";
  const greetingZh = name ? `${name} 您好` : "您好";
  const orderRef = compactOrderRef(input.orderId);
  const orderClauseEn = orderRef ? ` for order ${orderRef}` : "";
  const orderClauseZh = orderRef ? `（订单 ${orderRef}）` : "";
  const intent = detectBuyerMessageIntent(input.latestBuyerMessage);

  if (intent === "shipping") {
    if (input.tone === "concise") {
      return {
        intent,
        english: `${greetingEn}, we are checking the latest carrier scan${orderClauseEn} and will share the update shortly.`,
        chinese: `${greetingZh}，正在核实${orderClauseZh}最新物流，稍后同步。`,
      };
    }
    if (input.tone === "empathy") {
      return {
        intent,
        english: `${greetingEn}, sorry for the wait${orderClauseEn}. I'm checking the carrier status now and will follow up shortly.`,
        chinese: `${greetingZh}，抱歉让您久等${orderClauseZh}，正加急核查物流，确认后立刻回复。`,
      };
    }
    return {
      intent,
      english: `${greetingEn}! Thanks for checking in${orderClauseEn} — I'm checking your latest tracking scan and will update you shortly!`,
      chinese: `${greetingZh}！感谢询问${orderClauseZh}，正在查看最新物流节点，稍后同步！`,
    };
  }

  if (intent === "damage") {
    if (input.tone === "concise") {
      return {
        intent,
        english: `${greetingEn}, please share a quick photo of the item and box${orderClauseEn} so we can review resolution options.`,
        chinese: `${greetingZh}，麻烦提供商品及包装照片${orderClauseZh}，方便为您核实处理方案。`,
      };
    }
    if (input.tone === "empathy") {
      return {
        intent,
        english: `${greetingEn}, so sorry your item arrived damaged${orderClauseEn}. Please send a quick photo so I can prioritize making this right.`,
        chinese: `${greetingZh}，抱歉商品送达受损${orderClauseZh}，烦请发张照片，我优先为您跟进补救。`,
      };
    }
    return {
      intent,
      english: `${greetingEn}, sorry to hear about that${orderClauseEn}! Could you share a quick photo of the item and box so we can help right away?`,
      chinese: `${greetingZh}，抱歉遇到此情况${orderClauseZh}！麻烦拍张商品及包装照片，我马上跟进。`,
    };
  }

  if (intent === "refund") {
    if (input.tone === "concise") {
      return {
        intent,
        english: `${greetingEn}, we received your request${orderClauseEn} and are reviewing order status to confirm return or refund steps.`,
        chinese: `${greetingZh}，已收到申请${orderClauseZh}，正在核对订单状态并确认退换步骤。`,
      };
    }
    if (input.tone === "empathy") {
      return {
        intent,
        english: `${greetingEn}, I completely understand${orderClauseEn}. I'm reviewing your order details now and will reply promptly with next steps.`,
        chinese: `${greetingZh}，非常理解您的心情${orderClauseZh}，正在核对订单详情，很快给您处理说明。`,
      };
    }
    return {
      intent,
      english: `${greetingEn}! Thanks for letting us know${orderClauseEn} — I'm checking your order now to share the quickest return option.`,
      chinese: `${greetingZh}！感谢告知${orderClauseZh}，正在核对订单信息，稍后提供退换指引。`,
    };
  }

  if (intent === "product") {
    if (input.tone === "concise") {
      return {
        intent,
        english: `${greetingEn}, thanks for asking. Share your preferred shade, size, or skin type and I'll recommend the best match.`,
        chinese: `${greetingZh}，感谢咨询，方便告知色号、尺码或肤质偏好吗？我为您准确推荐。`,
      };
    }
    if (input.tone === "empathy") {
      return {
        intent,
        english: `${greetingEn}, happy to help you pick with confidence. Share any sensitivity or preference and I'll verify the exact details.`,
        chinese: `${greetingZh}，很乐意帮您选对款式，请告知敏感顾虑或偏好，我为您核对详情。`,
      };
    }
    return {
      intent,
      english: `${greetingEn}! Great question — tell me your preferred shade or routine and I'll share our best match right away!`,
      chinese: `${greetingZh}！问得很好，告诉我偏好的色号或习惯，我马上推荐最合适款式！`,
    };
  }

  if (input.tone === "concise") {
    return {
      intent,
      english: `${greetingEn}, thank you for your message${orderClauseEn}. I'm reviewing the details and will follow up shortly.`,
      chinese: `${greetingZh}，已收到消息${orderClauseZh}，正在核实详情，稍后回复您。`,
    };
  }
  if (input.tone === "empathy") {
    return {
      intent,
      english: `${greetingEn}, thank you for your patience${orderClauseEn}. I'm looking into this carefully and will reply soon.`,
      chinese: `${greetingZh}，感谢耐心等待${orderClauseZh}，我正在仔细核查，会尽快回复您。`,
    };
  }
  return {
    intent,
    english: `${greetingEn}! Thanks for reaching out${orderClauseEn} — I'm checking this for you now and will reply shortly!`,
    chinese: `${greetingZh}！感谢联系${orderClauseZh}，正在为您核查，稍后立刻回复！`,
  };
}

async function defaultCopyToClipboard(text: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

export function CustomerServiceQuickDraftBar({
  conversationKey,
  buyerName,
  latestBuyerMessage,
  orderId,
  hasOpenEscalation = false,
  onApplyToEscalation,
  onCopyDraft,
}: CustomerServiceQuickDraftBarProps) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [tone, setTone] = useState<CustomerServiceDraftTone>("friendly");
  const [drafting, setDrafting] = useState(DRAFT_PULSE_MS > 0);

  const draft = useMemo(
    () =>
      buildCustomerServiceQuickDraft({
        buyerName,
        latestBuyerMessage,
        orderId,
        tone,
      }),
    [buyerName, latestBuyerMessage, orderId, tone],
  );

  useEffect(() => {
    if (DRAFT_PULSE_MS <= 0) {
      setDrafting(false);
      return;
    }
    setDrafting(true);
    const timer = window.setTimeout(() => setDrafting(false), DRAFT_PULSE_MS);
    return () => window.clearTimeout(timer);
  }, [conversationKey, tone, latestBuyerMessage]);

  const orderRef = compactOrderRef(orderId);

  async function handleAcceptDraft(): Promise<void> {
    try {
      if (onCopyDraft) {
        await onCopyDraft(draft.english);
      } else {
        await defaultCopyToClipboard(draft.english);
      }
      if (hasOpenEscalation && onApplyToEscalation) {
        onApplyToEscalation(draft.english);
        showToast(t("uxWorkspace.csDraftFilledEscalationToast"), {
          type: "ai",
          description: t("uxWorkspace.csDraftReadOnlyBadge"),
        });
      } else {
        showToast(t("uxWorkspace.csDraftCopiedToast"), {
          type: "ai",
          description: t("uxWorkspace.csDraftReadOnlyBadge"),
        });
      }
    } catch {
      showToast(t("ecommerce.customerServiceWorkspace.copyFailed"), "error");
    }
  }

  useKeyboardShortcuts(
    [
      {
        key: "Tab",
        handler: () => {
          void handleAcceptDraft();
        },
      },
    ],
    { enabled: Boolean(conversationKey) },
  );

  return (
    <section
      className="tk-v1-chat-preview"
      data-testid="cs-quick-draft-bar"
      aria-label={t("uxWorkspace.csDraftTitle")}
      style={{ padding: "6px 10px", gap: "5px" }}
    >
      <TkCluster justify="between" align="center" gap="sm">
        <TkSignalTrace
          compact
          state={drafting ? "acting" : "complete"}
          label={drafting ? t("uxWorkspace.csDraftGenerating") : t("uxWorkspace.csDraftTitle")}
          progress={
            orderRef
              ? t("uxWorkspace.csDraftOrderRef", { orderId: orderRef })
              : t("uxWorkspace.csDraftReady")
          }
        />
        <TkCluster gap="sm" align="center">
          <TkSegmented
            size="sm"
            label={t("uxWorkspace.csDraftToneLabel")}
            value={tone}
            items={[
              { id: "friendly", label: t("uxWorkspace.csDraftToneFriendly") },
              { id: "concise", label: t("uxWorkspace.csDraftToneConcise") },
              { id: "empathy", label: t("uxWorkspace.csDraftToneEmpathy") },
            ]}
            onChange={(next) => setTone(next as CustomerServiceDraftTone)}
          />
          <TkButton size="sm" variant="secondary" onClick={() => void handleAcceptDraft()}>
            {hasOpenEscalation && onApplyToEscalation
              ? t("uxWorkspace.csDraftFillEscalationAction")
              : t("uxWorkspace.csDraftCopyAction")}{" "}
            <TkKbd subtle>Tab</TkKbd>
          </TkButton>
        </TkCluster>
      </TkCluster>

      <div
        className="tk-v1-chat-bubble tk-v1-chat-bubble-ai"
        style={{ alignSelf: "stretch", maxWidth: "100%", padding: "6px 10px", gap: "3px" }}
      >
        <TkStreamingText
          key={`${conversationKey}:${tone}:${draft.english}`}
          text={draft.english}
          active={!drafting}
        />
        <div
          className="tk-v1-chat-translation"
          style={{
            paddingTop: "4px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: "4px 12px",
          }}
        >
          <span>
            {t("uxWorkspace.csDraftTranslationLabel")}: {draft.chinese}
          </span>
          <span style={{ flexShrink: 0 }}>{t("uxWorkspace.csDraftReadOnlyBadge")}</span>
        </div>
      </div>
    </section>
  );
}
