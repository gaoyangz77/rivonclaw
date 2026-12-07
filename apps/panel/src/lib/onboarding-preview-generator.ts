import type {
  ShopDiagnosticProductPreview,
  ShopDiagnosticSamplePreview,
  ShopDiagnosticSnapshot,
} from "../hooks/useShopDiagnosticSnapshot.js";

export interface OnboardingInquiryPreview {
  languageLabel: string;
  productTitle: string;
  priceText: string | null;
  buyerMessage: string;
  buyerChineseMeaning: string;
  replyDraft: string;
  replyChineseMeaning: string;
  source: "live_product" | "demo_fixture" | "simulated";
}

export interface OnboardingSampleReviewPreview {
  sample: ShopDiagnosticSamplePreview;
  verdict: "approve" | "review";
  reasonKey: "previewSampleReasonApprove" | "previewSampleReasonReview";
  fulfillmentRate: number;
  formattedGmv: string;
  formattedViews: string;
}

interface InquiryTemplate {
  languageLabel: string;
  buyerMessage: (product: string, price: string | null) => string;
  buyerChinese: (product: string) => string;
  replyDraft: (product: string, price: string | null) => string;
  replyChinese: (product: string, price: string | null) => string;
}

function marketTemplates(region: string): readonly InquiryTemplate[] {
  const upper = region.toUpperCase();
  if (upper === "TH") {
    return [
      {
        languageLabel: "ไทย",
        buyerMessage: (product) => `สวัสดีค่ะ สินค้า "${product}" มีของพร้อมส่งไหมคะ กี่วันถึง?`,
        buyerChinese: (product) => `你好，请问「${product}」现在有现货吗？大概几天送到？`,
        replyDraft: (product, price) =>
          `สวัสดีค่ะ "${product}"${price ? ` (${price})` : ""} มีสินค้าพร้อมส่งค่ะ ปกติจัดส่งภายใน 1–2 วันทำการ หากต้องการดูรายละเอียดเพิ่มเติมแจ้งได้เลยนะคะ`,
        replyChinese: (product, price) =>
          `您好，「${product}」${price ? `（${price}）` : ""}目前有现货，通常 1–2 个工作日内发出；如需确认规格或售后细则随时告诉我。`,
      },
      {
        languageLabel: "ไทย",
        buyerMessage: (product) => `ถ้าได้รับ "${product}" แล้วกล่องบุบหรือเสียหาย เปลี่ยนได้ไหมคะ?`,
        buyerChinese: (product) => `如果收到「${product}」时包装破损，可以换货吗？`,
        replyDraft: (product) =>
          `ได้เลยค่ะ หาก "${product}" เสียหายระหว่างขนส่ง รบกวนส่งรูปสินค้าและเลขคำสั่งซื้อมาได้เลย ทางร้านจะรีบตรวจสอบและดูแลให้ตามนโยบายร้านค่ะ`,
        replyChinese: (product) =>
          `可以的。如「${product}」运输途中受损，请发一下实物照片和订单号，我们会第一时间核实并按店铺售后政策为您处理。`,
      },
    ];
  }

  if (upper === "MX" || upper === "ES") {
    return [
      {
        languageLabel: "Español",
        buyerMessage: (product) =>
          `Hola, ¿tienen "${product}" disponible para envío rápido? ¿Cuánto tarda en llegar?`,
        buyerChinese: (product) => `你好，「${product}」现在有货吗？大概多久能收到？`,
        replyDraft: (product, price) =>
          `¡Hola! Sí, "${product}"${price ? ` (${price})` : ""} está disponible ahora mismo. Normalmente despachamos en 1–2 días hábiles y podrás ver el rastreo en tu pedido.`,
        replyChinese: (product, price) =>
          `您好！「${product}」${price ? `（${price}）` : ""}目前在售有货，通常 1–2 个工作日内发货，发出后可在订单页查看物流追踪。`,
      },
      {
        languageLabel: "Español",
        buyerMessage: (product) =>
          `Si "${product}" llega dañado en el envío, ¿cómo puedo pedir soporte?`,
        buyerChinese: (product) => `如果「${product}」收到时破损了怎么申请售后？`,
        replyDraft: (product) =>
          `Si "${product}" llega con algún daño, envíanos una foto del paquete y tu número de pedido. Lo revisaremos de inmediato conforme a la política de la tienda.`,
        replyChinese: (product) =>
          `若「${product}」运输破损，请发送包裹照片与订单号，我们会按店铺售后政策第一时间核实并为您跟进处理。`,
      },
    ];
  }

  if (upper === "ID") {
    return [
      {
        languageLabel: "Bahasa Indonesia",
        buyerMessage: (product) => `Halo kak, "${product}" ready stock? Kira-kira berapa hari sampai?`,
        buyerChinese: (product) => `你好，「${product}」有现货吗？大概几天到？`,
        replyDraft: (product, price) =>
          `Halo kak! "${product}"${price ? ` (${price})` : ""} ready stock ya. Pesanan biasanya diproses dalam 1–2 hari kerja dan nomor resi akan otomatis muncul di pesanan.`,
        replyChinese: (product, price) =>
          `您好！「${product}」${price ? `（${price}）` : ""}有现货，通常 1–2 个工作日内发货，发出后订单内会自动更新物流单号。`,
      },
    ];
  }

  // Default English (US Local, UK, SG, MY, EU fallback)
  return [
    {
      languageLabel: "English",
      buyerMessage: (product) =>
        `Hi! Is "${product}" in stock right now? How fast does it ship?`,
      buyerChinese: (product) => `你好，请问「${product}」现在有现货吗？多久能发货？`,
      replyDraft: (product, price) =>
        `Hi there! Yes, "${product}"${price ? ` (${price})` : ""} is currently in stock. Orders typically ship within 1–2 business days, and tracking updates right inside your TikTok Shop order.`,
      replyChinese: (product, price) =>
        `您好！「${product}」${price ? `（${price}）` : ""}目前在售有货，通常 1–2 个工作日内发出，物流单号会同步显示在 TikTok Shop 订单中。`,
    },
    {
      languageLabel: "English",
      buyerMessage: (product) =>
        `Hey, what if "${product}" arrives damaged during shipping? Can I get a replacement?`,
      buyerChinese: (product) => `如果「${product}」运输中摔坏了可以补发或处理售后吗？`,
      replyDraft: (product) =>
        `Of course — if "${product}" arrives damaged, please send a quick photo of the item and your order number here. I will verify the order details right away and arrange the next step per our store policy.`,
      replyChinese: (product) =>
        `当然可以。如「${product}」运输途中受损，请发一张破损照片和订单号，我会立刻核对订单详情并按店铺售后政策为您跟进（涉及超额赔付将转主管确认）。`,
    },
  ];
}

function formatPrice(product: ShopDiagnosticProductPreview | undefined, region: string): string | null {
  if (!product?.priceMin) return null;
  const currency = region.toUpperCase() === "UK" || region.toUpperCase() === "GB" ? "£" : "$";
  return `${currency}${product.priceMin}`;
}

/**
 * Pure read-only preview generator for onboarding Step 2.
 * Uses only already-fetched diagnostic snapshot data and never triggers any outbound write or
 * undocumented GraphQL endpoint; designed as a clean seam for a future read-only LLM preview API.
 */
export function buildInquiryPreview(
  snapshot: ShopDiagnosticSnapshot,
  isDemo: boolean,
  variantIndex = 0,
): OnboardingInquiryPreview {
  const product = snapshot.products[variantIndex % Math.max(1, snapshot.products.length)];
  const productTitle = product?.title || snapshot.shopName || "Hero Product";
  const priceText = formatPrice(product, snapshot.region);
  const templates = marketTemplates(snapshot.region);
  const template = templates[Math.abs(variantIndex) % templates.length]!;

  return {
    languageLabel: template.languageLabel,
    productTitle,
    priceText,
    buyerMessage: template.buyerMessage(productTitle, priceText),
    buyerChineseMeaning: template.buyerChinese(productTitle),
    replyDraft: template.replyDraft(productTitle, priceText),
    replyChineseMeaning: template.replyChinese(productTitle, priceText),
    source: isDemo ? "demo_fixture" : product ? "live_product" : "simulated",
  };
}

function formatCompactNumber(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  if (value >= 10_000) return `${(value / 1000).toFixed(1)}k`;
  return value.toLocaleString("en-US");
}

function formatUsd(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

export function buildSampleReviewPreview(
  snapshot: ShopDiagnosticSnapshot,
): OnboardingSampleReviewPreview | null {
  const sample = snapshot.sampleApplications[0];
  if (!sample) return null;

  const rate = sample.fulfillmentRatePercent ?? 0;
  const gmv = sample.gmv30dUsd ?? 0;
  const views = sample.avgVideoViews ?? 0;
  const approve = rate >= 75 && (gmv >= 1000 || views >= 5000);

  return {
    sample,
    verdict: approve ? "approve" : "review",
    reasonKey: approve ? "previewSampleReasonApprove" : "previewSampleReasonReview",
    fulfillmentRate: rate,
    formattedGmv: formatUsd(sample.gmv30dUsd),
    formattedViews: formatCompactNumber(sample.avgVideoViews),
  };
}
