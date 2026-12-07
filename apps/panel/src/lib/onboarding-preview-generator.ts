import type {
  ShopDiagnosticProductPreview,
  ShopDiagnosticSamplePreview,
  ShopDiagnosticSnapshot,
} from "../hooks/useShopDiagnosticSnapshot.js";

export type OnboardingInquiryTone = "friendly" | "concise" | "conversion";

export interface OnboardingInquiryPreview {
  languageLabel: string;
  productTitle: string;
  priceText: string | null;
  buyerMessage: string;
  buyerChineseMeaning: string;
  replyDraft: string;
  replyChineseMeaning: string;
  tone: OnboardingInquiryTone;
  source: "live_product" | "demo_fixture" | "simulated";
}

export interface OnboardingSampleReviewPreview {
  sample: ShopDiagnosticSamplePreview;
  verdict: "approve" | "review";
  reasonKey: "previewSampleReasonApprove" | "previewSampleReasonReview";
  fulfillmentRate: number;
  formattedGmv: string;
  formattedViews: string;
  gmv30dUsd: number;
  estimatedMinutesSaved: number;
}

interface ToneReplyCopy {
  replyDraft: (product: string, price: string | null) => string;
  replyChinese: (product: string, price: string | null) => string;
}

interface InquiryTemplate {
  languageLabel: string;
  buyerMessage: (product: string, price: string | null) => string;
  buyerChinese: (product: string) => string;
  tones: Record<OnboardingInquiryTone, ToneReplyCopy>;
}

const DEFAULT_MINUTES_SAVED_PER_SAMPLE = 4;

function marketTemplates(region: string): readonly InquiryTemplate[] {
  const upper = region.toUpperCase();
  if (upper === "TH") {
    return [
      {
        languageLabel: "ไทย",
        buyerMessage: (product) => `สวัสดีค่ะ สินค้า "${product}" มีของพร้อมส่งไหมคะ กี่วันถึง?`,
        buyerChinese: (product) => `你好，请问「${product}」现在有现货吗？大概几天送到？`,
        tones: {
          friendly: {
            replyDraft: (product, price) =>
              `สวัสดีค่ะ "${product}"${price ? ` (${price})` : ""} มีสินค้าพร้อมส่งค่ะ ปกติจัดส่งภายใน 1–2 วันทำการ หากต้องการดูรายละเอียดเพิ่มเติมแจ้งได้เลยนะคะ`,
            replyChinese: (product, price) =>
              `您好，「${product}」${price ? `（${price}）` : ""}目前有现货，通常 1–2 个工作日内发出；如需确认规格或售后细则随时告诉我。`,
          },
          concise: {
            replyDraft: (product, price) =>
              `"${product}"${price ? ` (${price})` : ""} พร้อมส่งค่ะ จัดส่งใน 1–2 วันทำการ และเช็กเลขพัสดุในหน้าคำสั่งซื้อได้ทันทีค่ะ`,
            replyChinese: (product, price) =>
              `「${product}」${price ? `（${price}）` : ""}有现货，1–2 个工作日内发出，订单页可直接查看物流单号。`,
          },
          conversion: {
            replyDraft: (product, price) =>
              `มีพร้อมส่งเลยค่ะ! "${product}"${price ? ` (${price})` : ""} เป็นรุ่นยอดนิยมของร้าน หากสั่งวันนี้ทางร้านรีบแพ็กส่งใน 1–2 วันทำการให้เลยนะคะ`,
            replyChinese: (product, price) =>
              `有现货！「${product}」${price ? `（${price}）` : ""}是本店热门款，今天下单我们会在 1–2 个工作日内优先为您打包发出。`,
          },
        },
      },
      {
        languageLabel: "ไทย",
        buyerMessage: (product) => `ถ้าได้รับ "${product}" แล้วกล่องบุบหรือเสียหาย เปลี่ยนได้ไหมคะ?`,
        buyerChinese: (product) => `如果收到「${product}」时包装破损，可以换货吗？`,
        tones: {
          friendly: {
            replyDraft: (product) =>
              `ได้เลยค่ะ หาก "${product}" เสียหายระหว่างขนส่ง รบกวนส่งรูปสินค้าและเลขคำสั่งซื้อมาได้เลย ทางร้านจะรีบตรวจสอบและดูแลให้ตามนโยบายร้านค่ะ`,
            replyChinese: (product) =>
              `可以的。如「${product}」运输途中受损，请发一下实物照片和订单号，我们会第一时间核实并按店铺售后政策为您处理。`,
          },
          concise: {
            replyDraft: (product) =>
              `ดูแลให้ค่ะ หาก "${product}" เสียหายจากขนส่ง ส่งรูปสินค้า + เลขคำสั่งซื้อ ทางร้านตรวจสอบและดำเนินการตามนโยบายหลังการขายทันทีค่ะ`,
            replyChinese: (product) =>
              `可以处理。如「${product}」运输破损，请发照片和订单号，我们按店铺售后政策第一时间核实跟进。`,
          },
          conversion: {
            replyDraft: (product) =>
              `สบายใจได้เลยค่ะ ทางร้านแพ็กกันกระแทกอย่างดี และหาก "${product}" เสียหายระหว่างขนส่ง เพียงส่งรูปพร้อมเลขคำสั่งซื้อ เราดูแลตามนโยบายร้านให้เต็มที่ค่ะ`,
            replyChinese: (product) =>
              `请放心，我们会做好防震打包；万一「${product}」运输破损，发照片和订单号即可按店铺售后政策妥善处理，可安心下单。`,
          },
        },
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
        tones: {
          friendly: {
            replyDraft: (product, price) =>
              `¡Hola! Sí, "${product}"${price ? ` (${price})` : ""} está disponible ahora mismo. Normalmente despachamos en 1–2 días hábiles y podrás ver el rastreo en tu pedido.`,
            replyChinese: (product, price) =>
              `您好！「${product}」${price ? `（${price}）` : ""}目前在售有货，通常 1–2 个工作日内发货，发出后可在订单页查看物流追踪。`,
          },
          concise: {
            replyDraft: (product, price) =>
              `Sí, "${product}"${price ? ` (${price})` : ""} está en stock. Envío en 1–2 días hábiles con seguimiento directo en TikTok Shop.`,
            replyChinese: (product, price) =>
              `有货，「${product}」${price ? `（${price}）` : ""} 1–2 个工作日内发出，可在 TikTok Shop 直接查看物流。`,
          },
          conversion: {
            replyDraft: (product, price) =>
              `¡Sí, está listo para salir hoy! "${product}"${price ? ` (${price})` : ""} se agota rápido; si haces tu pedido hoy, despachamos en 1–2 días hábiles con rastreo completo.`,
            replyChinese: (product, price) =>
              `有现货可安排发出！「${product}」${price ? `（${price}）` : ""}近期走量较快，今天下单 1–2 个工作日内发货并同步全程物流。`,
          },
        },
      },
      {
        languageLabel: "Español",
        buyerMessage: (product) =>
          `Si "${product}" llega dañado en el envío, ¿cómo puedo pedir soporte?`,
        buyerChinese: (product) => `如果「${product}」收到时破损了怎么申请售后？`,
        tones: {
          friendly: {
            replyDraft: (product) =>
              `Si "${product}" llega con algún daño, envíanos una foto del paquete y tu número de pedido. Lo revisaremos de inmediato conforme a la política de la tienda.`,
            replyChinese: (product) =>
              `若「${product}」运输破损，请发送包裹照片与订单号，我们会按店铺售后政策第一时间核实并为您跟进处理。`,
          },
          concise: {
            replyDraft: (product) =>
              `Si "${product}" llega dañado, comparte foto del artículo y número de pedido aquí; revisamos y resolvemos según la política de la tienda.`,
            replyChinese: (product) =>
              `如「${product}」破损，发实物照片与订单号即可，我们将按店铺售后政策快速核实处理。`,
          },
          conversion: {
            replyDraft: (product) =>
              `Puedes comprar con tranquilidad: protegemos cada envío y, si "${product}" llega con daño, con una foto y tu número de pedido te ayudamos enseguida según nuestra política.`,
            replyChinese: (product) =>
              `您可以放心下单：每个包裹都会加固保护；若「${product}」运输受损，发照片和订单号即可按店铺政策第一时间处理。`,
          },
        },
      },
    ];
  }

  if (upper === "ID") {
    return [
      {
        languageLabel: "Bahasa Indonesia",
        buyerMessage: (product) => `Halo kak, "${product}" ready stock? Kira-kira berapa hari sampai?`,
        buyerChinese: (product) => `你好，「${product}」有现货吗？大概几天到？`,
        tones: {
          friendly: {
            replyDraft: (product, price) =>
              `Halo kak! "${product}"${price ? ` (${price})` : ""} ready stock ya. Pesanan biasanya diproses dalam 1–2 hari kerja dan nomor resi akan otomatis muncul di pesanan.`,
            replyChinese: (product, price) =>
              `您好！「${product}」${price ? `（${price}）` : ""}有现货，通常 1–2 个工作日内发货，发出后订单内会自动更新物流单号。`,
          },
          concise: {
            replyDraft: (product, price) =>
              `"${product}"${price ? ` (${price})` : ""} ready stock. Pengiriman 1–2 hari kerja, resi otomatis terupdate di pesanan.`,
            replyChinese: (product, price) =>
              `「${product}」${price ? `（${price}）` : ""}有现货，1–2 个工作日发出，订单自动同步物流单号。`,
          },
          conversion: {
            replyDraft: (product, price) =>
              `Ready stock kak! "${product}"${price ? ` (${price})` : ""} termasuk favorit di toko kami — checkout hari ini agar bisa diproses kirim dalam 1–2 hari kerja ya.`,
            replyChinese: (product, price) =>
              `有现货！「${product}」${price ? `（${price}）` : ""}是本店人气款，今天下单我们会在 1–2 个工作日内为您安排发出。`,
          },
        },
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
      tones: {
        friendly: {
          replyDraft: (product, price) =>
            `Hi there! Yes, "${product}"${price ? ` (${price})` : ""} is currently in stock. Orders typically ship within 1–2 business days, and tracking updates right inside your TikTok Shop order.`,
          replyChinese: (product, price) =>
            `您好！「${product}」${price ? `（${price}）` : ""}目前在售有货，通常 1–2 个工作日内发出，物流单号会同步显示在 TikTok Shop 订单中。`,
        },
        concise: {
          replyDraft: (product, price) =>
            `Yes — "${product}"${price ? ` (${price})` : ""} is in stock and ships within 1–2 business days. Tracking appears automatically in your TikTok Shop order.`,
          replyChinese: (product, price) =>
            `有货。「${product}」${price ? `（${price}）` : ""}将在 1–2 个工作日内发出，TikTok Shop 订单内自动更新追踪单号。`,
        },
        conversion: {
          replyDraft: (product, price) =>
            `Hi! Good news — "${product}"${price ? ` (${price})` : ""} is ready to ship right now. Place your order today and we'll dispatch within 1–2 business days with full TikTok Shop tracking so you get it fast.`,
          replyChinese: (product, price) =>
            `好消息！「${product}」${price ? `（${price}）` : ""}现在有现货待发。今天下单我们会在 1–2 个工作日内发出并提供全程物流追踪，方便您早日收到。`,
        },
      },
    },
    {
      languageLabel: "English",
      buyerMessage: (product) =>
        `Hey, what if "${product}" arrives damaged during shipping? Can I get a replacement?`,
      buyerChinese: (product) => `如果「${product}」运输中摔坏了可以补发或处理售后吗？`,
      tones: {
        friendly: {
          replyDraft: (product) =>
            `Of course — if "${product}" arrives damaged, please send a quick photo of the item and your order number here. I will verify the order details right away and arrange the next step per our store policy.`,
          replyChinese: (product) =>
            `当然可以。如「${product}」运输途中受损，请发一张破损照片和订单号，我会立刻核对订单详情并按店铺售后政策为您跟进（涉及超额赔付将转主管确认）。`,
        },
        concise: {
          replyDraft: (product) =>
            `Yes. If "${product}" arrives damaged, reply with a photo and your order number. We verify immediately and resolve under our store after-sales policy.`,
          replyChinese: (product) =>
            `可以。如「${product}」运输受损，发破损照片和订单号即可，我们会第一时间核实并按店铺售后政策处理。`,
        },
        conversion: {
          replyDraft: (product) =>
            `You're covered — we pack every "${product}" carefully, and if anything arrives damaged in transit, just send a photo with your order ID here and our team will resolve it promptly per our store policy so you can order with confidence.`,
          replyChinese: (product) =>
            `请放心下单：每件「${product}」都会仔细防震打包；万一运输中受损，发照片和订单号我们就会按店铺售后政策快速为您解决。`,
        },
      },
    },
    {
      languageLabel: "English",
      buyerMessage: (product) =>
        `If I order two of "${product}" together, will they ship in one package?`,
      buyerChinese: (product) => `如果我一次买两件「${product}」，会合在一个包裹里发货吗？`,
      tones: {
        friendly: {
          replyDraft: (product, price) =>
            `Yes! Ordering two of "${product}"${price ? ` (${price} each)` : ""} in the same checkout ships together in one parcel with a single tracking number, usually within 1–2 business days.`,
          replyChinese: (product, price) =>
            `会的！同笔订单购买两件「${product}」${price ? `（单价 ${price}）` : ""}会合并打包在一个包裹发出、共用一个追踪单号，通常 1–2 个工作日发货。`,
        },
        concise: {
          replyDraft: (product, price) =>
            `Yes — multiple units of "${product}"${price ? ` (${price} each)` : ""} on one order ship together in one parcel within 1–2 business days.`,
          replyChinese: (product, price) =>
            `是的，同一订单购买多件「${product}」${price ? `（单价 ${price}）` : ""}会合并单包裹发货，1–2 个工作日内发出。`,
        },
        conversion: {
          replyDraft: (product, price) =>
            `Yes, both units of "${product}"${price ? ` (${price} each)` : ""} pack together in one shipment when ordered together — easier to track and convenient if you're stocking up or gifting!`,
          replyChinese: (product, price) =>
            `没问题，同单购买两件「${product}」${price ? `（单价 ${price}）` : ""}会合箱发出、一个单号搞定追踪，囤货或送人都很方便！`,
        },
      },
    },
  ];
}

function formatPrice(
  product: ShopDiagnosticProductPreview | undefined,
  region: string,
): string | null {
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
  tone: OnboardingInquiryTone = "friendly",
): OnboardingInquiryPreview {
  const product = snapshot.products[variantIndex % Math.max(1, snapshot.products.length)];
  const productTitle = product?.title || snapshot.shopName || "Hero Product";
  const priceText = formatPrice(product, snapshot.region);
  const templates = marketTemplates(snapshot.region);
  const template = templates[Math.abs(variantIndex) % templates.length]!;
  const toneCopy = template.tones[tone];

  return {
    languageLabel: template.languageLabel,
    productTitle,
    priceText,
    buyerMessage: template.buyerMessage(productTitle, priceText),
    buyerChineseMeaning: template.buyerChinese(productTitle),
    replyDraft: toneCopy.replyDraft(productTitle, priceText),
    replyChineseMeaning: toneCopy.replyChinese(productTitle, priceText),
    tone,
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

function evaluateSampleReview(sample: ShopDiagnosticSamplePreview): OnboardingSampleReviewPreview {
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
    gmv30dUsd: Math.max(0, Math.round(gmv)),
    estimatedMinutesSaved: DEFAULT_MINUTES_SAVED_PER_SAMPLE,
  };
}

function buildDemoFallbackCreators(
  snapshot: ShopDiagnosticSnapshot,
): readonly ShopDiagnosticSamplePreview[] {
  const productAt = (idx: number, fallback: string) =>
    snapshot.products[idx % Math.max(1, snapshot.products.length)]?.title || fallback;

  return [
    {
      id: "demo-fallback-maya",
      creatorName: "Maya Lin",
      creatorUsername: "@mayaglowdaily",
      creatorAvatarUrl: null,
      productTitle: productAt(0, "Vitamin C Brightening Serum 30ml"),
      followerCount: 48_200,
      avgVideoViews: 19_400,
      gmv30dUsd: 6_840,
      fulfillmentRatePercent: 94,
    },
    {
      id: "demo-fallback-chloe",
      creatorName: "Chloe Park",
      creatorUsername: "@chloeskincare",
      creatorAvatarUrl: null,
      productTitle: productAt(1, "Barrier Repair Gel Cream 50ml"),
      followerCount: 34_600,
      avgVideoViews: 14_800,
      gmv30dUsd: 4_120,
      fulfillmentRatePercent: 89,
    },
    {
      id: "demo-fallback-jake",
      creatorName: "Jake Rivera",
      creatorUsername: "@jakedailyfinds",
      creatorAvatarUrl: null,
      productTitle: productAt(2, "Peptide Lip Plumping Balm 12ml"),
      followerCount: 11_200,
      avgVideoViews: 740,
      gmv30dUsd: 85,
      fulfillmentRatePercent: 22,
    },
  ];
}

export function buildSampleReviewPreview(
  snapshot: ShopDiagnosticSnapshot,
): OnboardingSampleReviewPreview | null {
  const sample = snapshot.sampleApplications[0];
  if (!sample) return null;
  return evaluateSampleReview(sample);
}

/**
 * Builds an interactive sample triage queue (default 3 creators) for the onboarding sandbox.
 * Uses synced `snapshot.sampleApplications` first (preserving a contrasting `review` card when
 * available so sellers experience both approve & caution verdicts), and supplements with demo
 * creators only when `isDemo` is true.
 */
export function buildSampleReviewQueue(
  snapshot: ShopDiagnosticSnapshot,
  isDemo = false,
  maxItems = 3,
): OnboardingSampleReviewPreview[] {
  if (maxItems <= 0) return [];

  const evaluated = snapshot.sampleApplications.map(evaluateSampleReview);
  let selected: OnboardingSampleReviewPreview[];

  if (evaluated.length > maxItems) {
    const head = evaluated.slice(0, maxItems);
    const hasReviewInHead = head.some((item) => item.verdict === "review");
    const trailingReview = evaluated.slice(maxItems).find((item) => item.verdict === "review");
    if (!hasReviewInHead && trailingReview && maxItems >= 2) {
      selected = [...head.slice(0, maxItems - 1), trailingReview];
    } else {
      selected = head;
    }
  } else {
    selected = [...evaluated];
  }

  if (isDemo && selected.length < maxItems) {
    const seenIds = new Set(selected.map((item) => item.sample.id));
    const seenUsernames = new Set(
      selected.map((item) => item.sample.creatorUsername.trim().toLowerCase()).filter(Boolean),
    );
    for (const candidate of buildDemoFallbackCreators(snapshot)) {
      if (selected.length >= maxItems) break;
      const usernameKey = candidate.creatorUsername.trim().toLowerCase();
      if (seenIds.has(candidate.id) || (usernameKey && seenUsernames.has(usernameKey))) continue;
      seenIds.add(candidate.id);
      if (usernameKey) seenUsernames.add(usernameKey);
      selected.push(evaluateSampleReview(candidate));
    }
  }

  return selected;
}
