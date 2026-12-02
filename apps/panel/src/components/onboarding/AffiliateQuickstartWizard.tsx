import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  AFFILIATE_CAMPAIGN_CREATOR_STATES_QUERY,
  AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
  COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION,
  ECOMMERCE_SEARCH_PRODUCTS_QUERY,
  ENSURE_AFFILIATE_BUSINESS_DEVELOPERS_MUTATION,
  REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION,
  SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION,
  WRITE_AFFILIATE_CAMPAIGN_MUTATION,
} from "../../api/shops-queries.js";
import {
  CREATE_PRODUCT_KNOWLEDGE_MUTATION,
  LINK_PRODUCTS_TO_KNOWLEDGE_MUTATION,
} from "../../api/product-knowledge-queries.js";
import {
  DEMO_STORE_FIXTURE,
  addDemoCampaign,
  completeOnboardingMilestone,
  setDemoModeActive,
  setFirstRunModalDismissed,
  useOnboardingState,
  type DemoCreatorCandidate,
} from "../../lib/onboarding-state.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkField,
  TkLoadingState,
  TkPanel,
  TkSelect,
  TkTabs,
} from "../design-system/index.js";
import "./AffiliateQuickstartWizard.css";

export interface AffiliateQuickstartShopLike {
  id: string;
  shopName?: string | null;
  alias?: string | null;
  region?: string | null;
  timezone?: string | null;
  services?: {
    affiliateService?: {
      enabled?: boolean | null;
      deviceId?: string | null;
      campaignDailyCreatorOutreachLimit?: number | null;
    } | null;
  } | null;
}

export interface AffiliateQuickstartShopModelLike extends AffiliateQuickstartShopLike {
  setAffiliateServiceEnabled?: (
    enabled: boolean,
    currentDeviceId?: string | null,
  ) => Promise<unknown>;
  update?: (input: {
    services?: {
      affiliateService?: {
        campaignDailyCreatorOutreachLimit?: number;
      };
    };
  }) => Promise<unknown>;
}

export interface AffiliateQuickstartWizardProps {
  shops: readonly AffiliateQuickstartShopLike[];
  shopModels?: readonly AffiliateQuickstartShopModelLike[];
  myDeviceId?: string | null;
  defaultContactEmail?: string;
  onCampaignCreated?: (campaignId: string) => void;
  onClose?: () => void;
}

type WizardStep = 1 | 2 | 3;
type StrategyPresetId = "steady" | "scale" | "niche";
type DemoResultTab = "creators" | "samples";

interface QuickstartProduct {
  productId: string;
  title: string;
  priceLabel: string;
  category?: string;
  presetBrief?: {
    coreBenefits: string;
    targetAudience: string;
    shootingAngle: string;
    forbiddenClaims: string;
  };
}

interface ProductBriefDraft {
  coreBenefits: string;
  targetAudience: string;
  shootingAngle: string;
  forbiddenClaims: string;
}

interface RegionOutreachProfile {
  region: string;
  languageCode: "EN" | "TH" | "ES" | "DE" | "FR" | "IT" | "ID";
  languageLabel: string;
  defaultTimezone: string;
}

interface ScreeningCardView {
  id: string;
  nickname: string;
  username: string;
  followerCount: number;
  avgVideoViews: number;
  gmv30dUsd: number;
  fulfillmentRatePercent: number;
  decision: "qualified" | "filtered";
  reason: string;
  outreachMessage?: string;
}

interface PendingSampleCardView {
  id: string;
  creatorName: string;
  creatorUsername: string;
  productTitle: string;
  followerCount: number | null;
  avgVideoViews: number | null;
  gmv30dUsd: number | null;
  fulfillmentRatePercent: number | null;
  aiRecommendation: "approve" | "reject";
  aiReason: string;
  livePayload?: {
    sampleApplicationRecordId: string;
    creatorRelationshipId: string;
    projectionRevision: number;
    reviewDispositionRevision: number;
  };
}

const REGION_PROFILES: Record<string, RegionOutreachProfile> = {
  US: {
    region: "US",
    languageCode: "EN",
    languageLabel: "English (US)",
    defaultTimezone: "America/Los_Angeles",
  },
  GB: {
    region: "GB",
    languageCode: "EN",
    languageLabel: "English (UK)",
    defaultTimezone: "Europe/London",
  },
  TH: {
    region: "TH",
    languageCode: "TH",
    languageLabel: "ภาษาไทย (Thai)",
    defaultTimezone: "Asia/Bangkok",
  },
  MX: {
    region: "MX",
    languageCode: "ES",
    languageLabel: "Español (MX)",
    defaultTimezone: "America/Mexico_City",
  },
  ES: {
    region: "ES",
    languageCode: "ES",
    languageLabel: "Español (ES)",
    defaultTimezone: "Europe/Madrid",
  },
  DE: {
    region: "DE",
    languageCode: "DE",
    languageLabel: "Deutsch (DE)",
    defaultTimezone: "Europe/Berlin",
  },
  FR: {
    region: "FR",
    languageCode: "FR",
    languageLabel: "Français (FR)",
    defaultTimezone: "Europe/Paris",
  },
  IT: {
    region: "IT",
    languageCode: "IT",
    languageLabel: "Italiano (IT)",
    defaultTimezone: "Europe/Rome",
  },
  ID: {
    region: "ID",
    languageCode: "ID",
    languageLabel: "Bahasa Indonesia (ID)",
    defaultTimezone: "Asia/Jakarta",
  },
};

const STRATEGY_PRESETS: ReadonlyArray<{
  id: StrategyPresetId;
  titleKey: string;
  descKey: string;
  dailyTarget: number;
  guidance: string;
}> = [
  {
    id: "steady",
    titleKey: "onboardingAffiliate.strategySteadyTitle",
    descKey: "onboardingAffiliate.strategySteadyDesc",
    dailyTarget: 30,
    guidance:
      "1K-30K followers, high sample reply and fulfillment rate, consistent daily shoppable videos or live streams.",
  },
  {
    id: "scale",
    titleKey: "onboardingAffiliate.strategyScaleTitle",
    descKey: "onboardingAffiliate.strategyScaleDesc",
    dailyTarget: 50,
    guidance:
      "30K-200K followers with proven viral video views and verified 30-day shoppable GMV.",
  },
  {
    id: "niche",
    titleKey: "onboardingAffiliate.strategyNicheTitle",
    descKey: "onboardingAffiliate.strategyNicheDesc",
    dailyTarget: 20,
    guidance:
      "Vertical category specialists focused on detailed product demonstrations and high audience engagement.",
  },
];

function resolveRegionProfile(regionRaw: string | null | undefined): RegionOutreachProfile {
  const normalized = (regionRaw ?? "US").trim().toUpperCase();
  return REGION_PROFILES[normalized] ?? { ...REGION_PROFILES.US, region: normalized || "US" };
}

function normalizeExplanationLocale(
  value: string,
): GQL.AffiliateCampaignSearchPlanExplanationLocale {
  const locale = value.normalize("NFKC").trim().toLocaleLowerCase().split(/[-_]/u)[0];
  switch (locale) {
    case "zh":
      return GQL.AffiliateCampaignSearchPlanExplanationLocale.Zh;
    case "de":
      return GQL.AffiliateCampaignSearchPlanExplanationLocale.De;
    case "es":
      return GQL.AffiliateCampaignSearchPlanExplanationLocale.Es;
    case "fr":
      return GQL.AffiliateCampaignSearchPlanExplanationLocale.Fr;
    case "id":
      return GQL.AffiliateCampaignSearchPlanExplanationLocale.Id;
    case "it":
      return GQL.AffiliateCampaignSearchPlanExplanationLocale.It;
    case "th":
      return GQL.AffiliateCampaignSearchPlanExplanationLocale.Th;
    default:
      return GQL.AffiliateCampaignSearchPlanExplanationLocale.En;
  }
}

function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(value);
}

function synthesizeProductBrief(product: QuickstartProduct, region: string): ProductBriefDraft {
  if (product.presetBrief) {
    return { ...product.presetBrief };
  }
  const priceTag = product.priceLabel ? ` (${product.priceLabel})` : "";
  return {
    coreBenefits: `${product.title}${priceTag}: fast-demonstration daily essential with clear before/after value and high TikTok Shop conversion.`,
    targetAudience: `${region} TikTok Shop buyers looking for practical, proven-value everyday upgrades.`,
    shootingAngle:
      "First 3s real-life pain-point hook -> close-up texture/usage demo -> clear price + yellow-cart callout.",
    forbiddenClaims:
      "Avoid absolute medical cure guarantees, exaggerated before/after claims, or unverified regulatory endorsements.",
  };
}

function buildRegionalOutreachFallback(params: {
  profile: RegionOutreachProfile;
  productName: string;
  commissionRate: string;
  shopName: string;
  variant?: number;
}): { nativeText: string; chineseSummary: string } {
  const rate = params.commissionRate.trim() || "15";
  const product = params.productName || "our hero product";
  const shop = params.shopName || "our store";
  const alt = (params.variant ?? 0) % 2 === 1;

  const chineseSummary = alt
    ? `【中文语义对照】嗨 {{creator_name}}！非常喜欢你的带货内容风格。我们是 ${shop}，想邀请你体验热卖款「${product}」，现在开启 ${rate}% 专属高佣并免费寄样，期待和你合作拍一条真实测评短视频！`
    : `【中文语义对照】你好 {{creator_name}}！看到你的账号粉丝和我们「${product}」非常契合。我们 ${shop} 愿意为你免费寄出样品，并提供 ${rate}% 佣金比例，如果方便请回复我们安排寄样！`;

  switch (params.profile.languageCode) {
    case "TH":
      return {
        nativeText: alt
          ? `สวัสดี {{creator_name}}! ชอบสไตล์คลิปรีวิวของคุณมากเลยค่ะ จากร้าน ${shop} อยากชวนมาร่วมโปรโมตสินค้าขายดี {{product_name}} พร้อมค่าคอมมิชชัน ${rate}% และส่งสินค้าตัวอย่างให้ทดลองฟรีค่ะ`
          : `สวัสดีคุณ {{creator_name}}! คอนเทนต์ของคุณเหมาะกับสินค้า {{product_name}} ของร้าน ${shop} มาก เรายินดีส่งสินค้าตัวอย่างให้ฟรีพร้อมค่าคอม ${rate}% หากสนใจตอบกลับเพื่อให้เราจัดส่งได้เลยนะคะ`,
        chineseSummary,
      };
    case "ES":
      return {
        nativeText: alt
          ? `¡Hola {{creator_name}}! Nos encanta tu estilo de reseñas. En ${shop} queremos invitarte a probar {{product_name}} con una muestra gratis y un ${rate}% de comisión para tu audiencia.`
          : `¡Hola {{creator_name}}! Tu contenido encaja genial con {{product_name}} de ${shop}. Te ofrecemos muestra gratuita y ${rate}% de comisión. ¿Te la enviamos esta semana?`,
        chineseSummary,
      };
    case "DE":
      return {
        nativeText: alt
          ? `Hallo {{creator_name}}! Dein Content gefällt uns sehr. Wir von ${shop} möchten dir gern ein kostenloses Sample von {{product_name}} inklusive ${rate}% Provision zusenden.`
          : `Hi {{creator_name}}, dein Stil passt perfekt zu unserem Bestseller {{product_name}} (${shop}). Wir bieten ${rate}% Provision und senden dir gern direkt ein kostenloses Testmuster zu!`,
        chineseSummary,
      };
    case "FR":
      return {
        nativeText: alt
          ? `Bonjour {{creator_name}} ! Nous adorons vos vidéos. ${shop} souhaite vous envoyer un échantillon gratuit de {{product_name}} avec ${rate}% de commission sur vos ventes.`
          : `Salut {{creator_name}} ! Votre audience correspond parfaitement à {{product_name}} (${shop}). Nous serions ravis de vous offrir un échantillon gratuit et ${rate}% de commission.`,
        chineseSummary,
      };
    case "IT":
      return {
        nativeText: alt
          ? `Ciao {{creator_name}}! Adoriamo i tuoi video. Da ${shop} vorremmo inviarti un campione gratuito di {{product_name}} con il ${rate}% di commissione per i tuoi follower.`
          : `Ciao {{creator_name}}! Il tuo profilo è perfetto per {{product_name}} di ${shop}. Possiamo spedirti un campione omaggio con il ${rate}% di commissione: ti va di provarlo?`,
        chineseSummary,
      };
    case "ID":
      return {
        nativeText: alt
          ? `Halo {{creator_name}}! Kami suka sekali gaya review kamu. Dari toko ${shop}, kami ingin mengirim sampel gratis {{product_name}} dengan komisi ${rate}% untuk audiensmu.`
          : `Hai {{creator_name}}! Kontenmu cocok banget dengan produk unggulan kami {{product_name}} (${shop}). Ada sampel gratis dan komisi ${rate}% — boleh kami kirimkan minggu ini?`,
        chineseSummary,
      };
    default:
      return {
        nativeText: alt
          ? `Hi {{creator_name}}! Loved your recent product clips. Our team at ${shop} would love to ship you a free sample of {{product_name}} with ${rate}% commission—let us know if we can send one over!`
          : `Hey {{creator_name}}! Your audience is a great match for {{product_name}} from ${shop}. We'd love to send you a free sample box plus ${rate}% open commission for a short try-on video!`,
        chineseSummary,
      };
  }
}

function renderPersonalizedOutreach(
  template: string,
  creatorName: string,
  productName: string,
  shopName: string,
): string {
  return template
    .replaceAll("{{creator_name}}", creatorName)
    .replaceAll("{{product_name}}", productName)
    .replaceAll("{{shop_name}}", shopName);
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function resolveDefaultContactEmail(fallbackEmail?: string): string | undefined {
  const trimmed = fallbackEmail?.trim();
  if (trimmed && /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

function mapDemoCandidate(
  candidate: DemoCreatorCandidate,
  templateText: string,
  productName: string,
  shopName: string,
): ScreeningCardView {
  return {
    id: candidate.id,
    nickname: candidate.nickname,
    username: candidate.username,
    followerCount: candidate.followerCount,
    avgVideoViews: candidate.avgVideoViews,
    gmv30dUsd: candidate.gmv30dUsd,
    fulfillmentRatePercent: candidate.fulfillmentRatePercent,
    decision: candidate.decision,
    reason: candidate.reason,
    outreachMessage:
      candidate.decision === "qualified"
        ? renderPersonalizedOutreach(templateText, candidate.nickname, productName, shopName)
        : undefined,
  };
}

function isLiveCandidateQualified(state: GQL.AffiliateCampaignCreatorState): boolean {
  const decision = state.qualificationDecision?.trim().toUpperCase();
  return (
    state.status === GQL.AffiliateCampaignCreatorStateStatus.Scheduled ||
    state.status === GQL.AffiliateCampaignCreatorStateStatus.ReachedOut ||
    state.status === GQL.AffiliateCampaignCreatorStateStatus.Replied ||
    state.status === GQL.AffiliateCampaignCreatorStateStatus.Submitted ||
    state.preApproved === true ||
    decision === "QUALIFIED" ||
    decision === "APPROVED"
  );
}

export function AffiliateQuickstartWizard({
  shops,
  shopModels = [],
  myDeviceId = null,
  defaultContactEmail,
  onCampaignCreated,
  onClose,
}: AffiliateQuickstartWizardProps) {
  const { t, i18n } = useTranslation();
  const onboardingState = useOnboardingState();
  const isDemo = onboardingState.demoModeActive && shops.length === 0;
  const hasRealShop = shops.length > 0;

  const [selectedShopId, setSelectedShopId] = useState<string>(() => shops[0]?.id ?? "");
  const activeShop = useMemo(
    () => shops.find((shop) => shop.id === selectedShopId) ?? shops[0] ?? null,
    [selectedShopId, shops],
  );
  const activeShopModel = useMemo(
    () => shopModels.find((model) => model.id === activeShop?.id) ?? null,
    [activeShop?.id, shopModels],
  );

  useEffect(() => {
    if (shops.length > 0 && (!selectedShopId || !shops.some((s) => s.id === selectedShopId))) {
      setSelectedShopId(shops[0]!.id);
    }
  }, [selectedShopId, shops]);

  const activeRegionProfile = useMemo(
    () => resolveRegionProfile(isDemo ? DEMO_STORE_FIXTURE.region : activeShop?.region),
    [activeShop?.region, isDemo],
  );
  const activeShopName = isDemo
    ? DEMO_STORE_FIXTURE.shopName
    : activeShop?.alias?.trim() || activeShop?.shopName?.trim() || activeShop?.id || "My Shop";
  const activeTimezone = isDemo
    ? activeRegionProfile.defaultTimezone
    : activeShop?.timezone?.trim() || activeRegionProfile.defaultTimezone;

  const [step, setStep] = useState<WizardStep>(1);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [commissionRate, setCommissionRate] = useState<string>("15");
  const [briefExpanded, setBriefExpanded] = useState<boolean>(false);
  const [brief, setBrief] = useState<ProductBriefDraft>({
    coreBenefits: "",
    targetAudience: "",
    shootingAngle: "",
    forbiddenClaims: "",
  });
  const [knowledgeSavedForProduct, setKnowledgeSavedForProduct] = useState<string>("");
  const [savingKnowledge, setSavingKnowledge] = useState(false);

  const [selectedPreset, setSelectedPreset] = useState<StrategyPresetId>("steady");
  const [templateText, setTemplateText] = useState<string>("");
  const [templateSource, setTemplateSource] = useState<GQL.AffiliateCampaignMessageTemplateSource>(
    GQL.AffiliateCampaignMessageTemplateSource.UserAuthored,
  );
  const [collaborationInvitationText, setCollaborationInvitationText] = useState<string>("");
  const [templateVariant, setTemplateVariant] = useState<number>(0);
  const [templateChineseSummary, setTemplateChineseSummary] = useState<string>("");
  const [generatingTemplate, setGeneratingTemplate] = useState(false);

  const [launching, setLaunching] = useState(false);
  const [createdCampaignId, setCreatedCampaignId] = useState<string | null>(null);
  const [createdCampaignName, setCreatedCampaignName] = useState<string | null>(null);
  const [prerequisiteNotices, setPrerequisiteNotices] = useState<string[]>([]);
  const [demoResultTab, setDemoResultTab] = useState<DemoResultTab>("creators");
  const [sampleDecisions, setSampleDecisions] = useState<Record<string, "approved" | "rejected">>({});
  const [reviewingSampleId, setReviewingSampleId] = useState<string | null>(null);
  const [sampleReviewError, setSampleReviewError] = useState<string | null>(null);

  const productsQuery = useQuery<{ ecommerceSearchProducts: GQL.EcomProductSummary[] }>(
    ECOMMERCE_SEARCH_PRODUCTS_QUERY,
    {
      variables: {
        shopId: activeShop?.id ?? "",
        status: GQL.EcomProductStatus.Activate,
        limit: 24,
      },
      skip: isDemo || !activeShop?.id,
      fetchPolicy: "cache-and-network",
    },
  );

  const creatorStatesQuery = useQuery<{
    affiliateCampaignCreatorStates: GQL.AffiliateCampaignCreatorStatePage;
  }>(AFFILIATE_CAMPAIGN_CREATOR_STATES_QUERY, {
    variables: {
      input: {
        campaignId: createdCampaignId ?? "",
        limit: 10,
      },
    },
    skip: isDemo || step !== 3 || !createdCampaignId,
    fetchPolicy: "network-only",
  });

  const samplePageQuery = useQuery<{
    affiliateWorkbenchSamplePage: GQL.AffiliateWorkbenchSamplePage;
  }>(AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY, {
    variables: {
      input: {
        shopIds: activeShop?.id ? [activeShop.id] : [],
        statusFilter: GQL.AffiliateWorkbenchSampleStatusFilter.PendingReview,
        limit: 2,
      } satisfies GQL.AffiliateWorkbenchSamplePageInput,
    },
    skip: isDemo || step !== 3 || !activeShop?.id,
    fetchPolicy: "network-only",
  });

  const [createKnowledge] = useMutation<{
    createProductKnowledge: { id: string; name: string };
  }>(CREATE_PRODUCT_KNOWLEDGE_MUTATION);
  const [linkProductsToKnowledge] = useMutation<{
    linkProductsToKnowledge: GQL.LinkProductsToKnowledgePayload;
  }>(LINK_PRODUCTS_TO_KNOWLEDGE_MUTATION);
  const [suggestMessageTemplate] = useMutation<
    { suggestAffiliateCampaignMessageTemplate: GQL.AffiliateCampaignMessageTemplateSuggestion },
    { input: GQL.SuggestAffiliateCampaignMessageTemplateInput }
  >(SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION);
  const [ensureBusinessDevelopers] = useMutation<
    { ensureAffiliateBusinessDevelopers: GQL.EnsureAffiliateBusinessDevelopersPayload },
    { input: GQL.EnsureAffiliateBusinessDevelopersInput }
  >(ENSURE_AFFILIATE_BUSINESS_DEVELOPERS_MUTATION);
  const [completeOperationalOnboarding] = useMutation<{
    completeAffiliateOperationalOnboarding: GQL.AffiliateOperationalSettings;
  }>(COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION);
  const [writeCampaign] = useMutation<
    { writeAffiliateCampaign: GQL.AffiliateCampaign },
    { input: GQL.WriteAffiliateCampaignInput }
  >(WRITE_AFFILIATE_CAMPAIGN_MUTATION);
  const [reviewSampleApplication] = useMutation<
    { reviewAffiliateSampleApplication: GQL.AffiliateWorkbenchSampleRow },
    { input: GQL.ReviewAffiliateSampleApplicationInput }
  >(REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION);

  const availableProducts = useMemo<QuickstartProduct[]>(() => {
    if (isDemo) {
      return DEMO_STORE_FIXTURE.products.slice(0, 6).map((item) => ({
        productId: item.productId,
        title: item.title,
        priceLabel: `$${item.priceUsd}`,
        category: item.category,
        presetBrief: {
          coreBenefits: item.sellingPoints.coreBenefits,
          targetAudience: item.sellingPoints.targetAudience,
          shootingAngle: item.sellingPoints.creatorFaq,
          forbiddenClaims: item.sellingPoints.forbiddenClaims,
        },
      }));
    }
    const raw = productsQuery.data?.ecommerceSearchProducts ?? [];
    return raw.map((item) => ({
      productId: item.productId,
      title: item.title?.trim() || item.productId,
      priceLabel: item.priceMin ? `$${item.priceMin}` : "",
    }));
  }, [isDemo, productsQuery.data?.ecommerceSearchProducts]);

  const selectedProduct = useMemo(
    () =>
      availableProducts.find((item) => item.productId === selectedProductId) ??
      availableProducts[0] ??
      null,
    [availableProducts, selectedProductId],
  );

  const selectProduct = (product: QuickstartProduct) => {
    setSelectedProductId(product.productId);
    setBrief(synthesizeProductBrief(product, activeRegionProfile.region));
    setKnowledgeSavedForProduct("");
  };

  useEffect(() => {
    if (availableProducts.length === 0) return;
    if (!selectedProductId || !availableProducts.some((p) => p.productId === selectedProductId)) {
      const first = availableProducts[0]!;
      setSelectedProductId(first.productId);
      setBrief(synthesizeProductBrief(first, activeRegionProfile.region));
    }
  }, [activeRegionProfile.region, availableProducts, selectedProductId]);

  const currentPresetConfig = useMemo(
    () => STRATEGY_PRESETS.find((preset) => preset.id === selectedPreset) ?? STRATEGY_PRESETS[0]!,
    [selectedPreset],
  );

  const requestOrFallbackTemplate = async (variant: number) => {
    const productName = selectedProduct?.title ?? "our hero product";
    const fallback = buildRegionalOutreachFallback({
      profile: activeRegionProfile,
      productName,
      commissionRate,
      shopName: activeShopName,
      variant,
    });
    setTemplateText(fallback.nativeText);
    setTemplateChineseSummary(fallback.chineseSummary);
    setTemplateSource(GQL.AffiliateCampaignMessageTemplateSource.UserAuthored);
    setCollaborationInvitationText(
      `Free sample + ${commissionRate || "15"}% commission for ${productName}`,
    );

    if (isDemo || !activeShop?.id || !selectedProduct?.productId) return;

    setGeneratingTemplate(true);
    try {
      const result = await suggestMessageTemplate({
        variables: {
          input: {
            shopId: activeShop.id,
            productId: selectedProduct.productId,
            uiLocale: i18n.resolvedLanguage ?? i18n.language,
            guidance: `${currentPresetConfig.guidance} Target language: ${activeRegionProfile.languageLabel}.`,
            mode:
              variant > 0
                ? GQL.AffiliateCampaignTemplateGenerationMode.Alternative
                : GQL.AffiliateCampaignTemplateGenerationMode.Initial,
            previousDraft: variant > 0 ? fallback.nativeText : undefined,
          },
        },
      });
      const suggestion = result.data?.suggestAffiliateCampaignMessageTemplate;
      if (suggestion?.text?.trim()) {
        setTemplateText(suggestion.text.trim());
        setTemplateSource(
          suggestion.source ?? GQL.AffiliateCampaignMessageTemplateSource.AiGenerated,
        );
        if (suggestion.collaborationInvitationText?.trim()) {
          setCollaborationInvitationText(suggestion.collaborationInvitationText.trim());
        }
      }
    } catch {
      // Keep the instant regional fallback when AI suggestion is offline.
    } finally {
      setGeneratingTemplate(false);
    }
  };

  const handleStep1Next = async () => {
    if (!selectedProduct) return;

    if (!isDemo && activeShop?.id && knowledgeSavedForProduct !== selectedProduct.productId) {
      setSavingKnowledge(true);
      try {
        const created = await createKnowledge({
          variables: {
            input: {
              name: selectedProduct.title.slice(0, 80),
              usageInstructionsMarkdown: `## ${t("onboardingAffiliate.sellingPointCore")}\n${brief.coreBenefits}\n\n## ${t("onboardingAffiliate.sellingPointAudience")}\n${brief.targetAudience}`,
              creativeCasesMarkdown: `## ${t("onboardingAffiliate.sellingPointShooting")}\n${brief.shootingAngle}`,
              qaMarkdown: `## ${t("onboardingAffiliate.sellingPointForbidden")}\n${brief.forbiddenClaims}`,
            } satisfies GQL.CreateProductKnowledgeInput,
          },
        });
        const knowledgeId = created.data?.createProductKnowledge?.id;
        if (knowledgeId) {
          await linkProductsToKnowledge({
            variables: {
              input: {
                productKnowledgeId: knowledgeId,
                products: [{ shopId: activeShop.id, productId: selectedProduct.productId }],
              } satisfies GQL.LinkProductsToKnowledgeInput,
            },
          });
          setKnowledgeSavedForProduct(selectedProduct.productId);
        }
      } catch (error) {
        setPrerequisiteNotices((prev) => [
          ...prev.filter((msg) => !msg.includes("Product Knowledge")),
          `Product Knowledge auto-link notice: ${errorMessage(error)}`,
        ]);
      } finally {
        setSavingKnowledge(false);
      }
    }

    setStep(2);
    void requestOrFallbackTemplate(0);
  };

  const handleLaunch = async () => {
    setLaunching(true);
    const notices: string[] = [];
    const parsedRate = Number(commissionRate);
    const commissionRatePercent =
      Number.isFinite(parsedRate) && parsedRate > 0 && parsedRate <= 80 ? parsedRate : 15;
    const productTitle = selectedProduct?.title ?? "Vitamin C Brightening Serum 30ml";
    const campaignName = `${productTitle.slice(0, 48)} · Quickstart`;

    if (isDemo) {
      addDemoCampaign({
        id: `demo-campaign-${selectedProduct?.productId ?? "default"}`,
        name: campaignName,
        productName: productTitle,
        region: activeRegionProfile.region,
        commissionRate: commissionRatePercent,
        strategyLabel: t(currentPresetConfig.titleKey),
        sendWindow: `${activeTimezone} 08:00–22:00`,
        createdAt: Date.now(),
      });
      setCreatedCampaignName(campaignName);
    } else if (activeShop?.id && selectedProduct?.productId) {
      try {
        if (typeof activeShopModel?.setAffiliateServiceEnabled === "function") {
          const needsEnable =
            !activeShop.services?.affiliateService?.enabled ||
            (Boolean(myDeviceId) && !activeShop.services?.affiliateService?.deviceId);
          if (needsEnable) {
            await activeShopModel.setAffiliateServiceEnabled(true, myDeviceId ?? undefined);
          }
        }
        if (
          typeof activeShopModel?.update === "function" &&
          !activeShop.services?.affiliateService?.campaignDailyCreatorOutreachLimit
        ) {
          await activeShopModel.update({
            services: {
              affiliateService: {
                campaignDailyCreatorOutreachLimit: currentPresetConfig.dailyTarget,
              },
            },
          });
        }
      } catch (error) {
        notices.push(errorMessage(error));
      }

      try {
        await ensureBusinessDevelopers({
          variables: {
            input: {
              idempotencyKey: `quickstart-bd-${activeShop.id}`,
              entries: [
                {
                  clientKey: "quickstart-default-bd",
                  displayName: "Shop Outreach BD",
                  action: GQL.AffiliateBusinessDeveloperProvisionAction.CreateIfMissing,
                },
              ],
            },
          },
        });
      } catch (error) {
        notices.push(errorMessage(error));
      }

      try {
        await completeOperationalOnboarding();
      } catch (error) {
        notices.push(errorMessage(error));
      }

      try {
        const contactEmail = resolveDefaultContactEmail(defaultContactEmail);
        const campaignInput: GQL.WriteAffiliateCampaignInput = {
          shopId: activeShop.id,
          name: campaignName,
          products: [
            {
              productId: selectedProduct.productId,
              commissionRatePercent,
              shopAdsCommissionRatePercent: Math.min(commissionRatePercent, 5),
            },
          ],
          refreshProductSnapshot: true,
          searchPlanGuidance: currentPresetConfig.guidance,
          searchPlanExplanationLocale: normalizeExplanationLocale(
            i18n.resolvedLanguage ?? i18n.language,
          ),
          dailyOutreachTarget: currentPresetConfig.dailyTarget,
          endDays: 30,
          isSampleApprovalExempt: false,
          ...(contactEmail ? { sellerContactEmail: contactEmail } : {}),
          selectionPolicy: { strategy: GQL.AffiliateCampaignSelectionStrategy.AiPreApproval },
          firstTouchMode: GQL.AffiliateCampaignFirstTouchMode.DirectMessage,
          reachProtectedCreators: false,
          outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode.Uniform,
          messageTemplateText: templateText.trim(),
          collaborationInvitationText: collaborationInvitationText.trim(),
          messageTemplateSource: templateSource,
          messageProductName: selectedProduct.title.slice(0, 60),
          status: GQL.AffiliateCampaignStatus.Active,
        };

        const result = await writeCampaign({ variables: { input: campaignInput } });
        const created = result.data?.writeAffiliateCampaign;
        if (created?.id) {
          setCreatedCampaignId(created.id);
          setCreatedCampaignName(created.name);
          onCampaignCreated?.(created.id);
        } else {
          setCreatedCampaignName(campaignName);
        }
      } catch (error) {
        notices.push(errorMessage(error));
        setCreatedCampaignName(campaignName);
      }
    }

    setPrerequisiteNotices(notices);
    completeOnboardingMilestone("affiliateQuickstartDone");
    setLaunching(false);
    setStep(3);
  };

  // Real shop uses live creator states ONLY (zero fake creators); Demo Mode uses DEMO_STORE_FIXTURE.
  const demoScreeningCards = useMemo<ScreeningCardView[]>(() => {
    if (!isDemo) return [];
    const productName = selectedProduct?.title ?? "Vitamin C Brightening Serum 30ml";
    return DEMO_STORE_FIXTURE.creatorCandidates.map((candidate) =>
      mapDemoCandidate(candidate, templateText, productName, activeShopName),
    );
  }, [activeShopName, isDemo, selectedProduct?.title, templateText]);

  const liveCreatorRows = useMemo<ScreeningCardView[]>(() => {
    if (isDemo) return [];
    const items = creatorStatesQuery.data?.affiliateCampaignCreatorStates.items ?? [];
    const productName = selectedProduct?.title ?? "";
    return items.slice(0, 10).map((item, idx) => {
      const qualified = isLiveCandidateQualified(item);
      const nickname =
        item.creatorProfile?.nickname?.trim() ||
        item.creatorProfile?.username?.trim() ||
        `Creator ${idx + 1}`;
      const username = item.creatorProfile?.username?.trim()
        ? `@${item.creatorProfile.username.replace(/^@/, "")}`
        : `@creator_${item.creatorId.slice(-6)}`;
      return {
        id: item.id,
        nickname,
        username,
        followerCount: item.followerCount ?? item.creatorPerformance?.followerCount ?? 0,
        avgVideoViews: 0,
        gmv30dUsd: 0,
        fulfillmentRatePercent: qualified ? 100 : 0,
        decision: qualified ? "qualified" : "filtered",
        reason:
          item.decisionReason?.trim() ||
          item.eligibilityReasonCode?.trim() ||
          (qualified ? "Matched campaign criteria" : "Filtered by screening rules"),
        outreachMessage: qualified
          ? renderPersonalizedOutreach(templateText, nickname, productName, activeShopName)
          : undefined,
      };
    });
  }, [
    activeShopName,
    creatorStatesQuery.data?.affiliateCampaignCreatorStates.items,
    isDemo,
    selectedProduct?.title,
    templateText,
  ]);

  const qualifiedDemoCreators = useMemo(
    () => demoScreeningCards.filter((card) => card.decision === "qualified"),
    [demoScreeningCards],
  );
  const filteredDemoCreators = useMemo(
    () => demoScreeningCards.filter((card) => card.decision === "filtered"),
    [demoScreeningCards],
  );

  const pendingSamples = useMemo<PendingSampleCardView[]>(() => {
    if (isDemo) {
      return DEMO_STORE_FIXTURE.sampleApplications.slice(0, 2).map((sample) => ({
        id: sample.id,
        creatorName: sample.creatorName,
        creatorUsername: sample.creatorUsername,
        productTitle: sample.productTitle,
        followerCount: sample.followerCount,
        avgVideoViews: sample.avgVideoViews,
        gmv30dUsd: sample.gmv30dUsd,
        fulfillmentRatePercent: sample.fulfillmentRatePercent,
        aiRecommendation: sample.aiRecommendation,
        aiReason: sample.aiReason,
      }));
    }
    const items = samplePageQuery.data?.affiliateWorkbenchSamplePage.items ?? [];
    return items.slice(0, 2).map((row) => {
      const postRatePercent =
        row.creatorPostRate != null ? Math.round(row.creatorPostRate * 100) : null;
      const gmvUsd = row.creatorGmv?.amount ?? null;
      const shouldApprove =
        (postRatePercent === null || postRatePercent >= 60) && (gmvUsd === null || gmvUsd >= 100);
      return {
        id: row.id,
        creatorName: row.creatorName ?? row.creatorUsername ?? row.creatorRelationshipId,
        creatorUsername: row.creatorUsername
          ? `@${row.creatorUsername.replace(/^@/, "")}`
          : row.creatorRelationshipId,
        productTitle:
          row.productTitle ?? row.sampleApplication.skuName ?? row.sampleApplication.productId ?? "",
        followerCount: null,
        avgVideoViews: row.creatorAverageVideoViews ?? null,
        gmv30dUsd: gmvUsd,
        fulfillmentRatePercent: postRatePercent,
        aiRecommendation: shouldApprove ? "approve" : "reject",
        aiReason:
          row.proposal?.operatorSummary?.trim() ||
          (shouldApprove
            ? t("onboardingAffiliate.aiSuggestApprove")
            : t("onboardingAffiliate.aiSuggestReject")),
        livePayload: {
          sampleApplicationRecordId: row.sampleApplication.id,
          creatorRelationshipId: row.sampleApplication.creatorRelationshipId,
          projectionRevision: row.sampleApplication.projectionRevision,
          reviewDispositionRevision: row.sampleApplication.reviewDispositionRevision,
        },
      };
    });
  }, [isDemo, samplePageQuery.data?.affiliateWorkbenchSamplePage.items, t]);

  const handleSampleDecision = async (
    sample: PendingSampleCardView,
    decision: "approved" | "rejected",
  ) => {
    setSampleReviewError(null);
    if (isDemo || !sample.livePayload) {
      setSampleDecisions((prev) => ({ ...prev, [sample.id]: decision }));
      return;
    }

    setReviewingSampleId(sample.id);
    try {
      await reviewSampleApplication({
        variables: {
          input: {
            sampleApplicationRecordId: sample.livePayload.sampleApplicationRecordId,
            creatorRelationshipId: sample.livePayload.creatorRelationshipId,
            projectionRevision: sample.livePayload.projectionRevision,
            reviewDispositionRevision: sample.livePayload.reviewDispositionRevision,
            decision:
              decision === "approved"
                ? GQL.AffiliateSampleReviewDecision.Approve
                : GQL.AffiliateSampleReviewDecision.Reject,
            executionMode: GQL.AffiliateSampleReviewExecutionMode.PlatformAction,
            rejectReason:
              decision === "rejected" ? GQL.AffiliateSampleRejectReason.LowExpectedSales : null,
          },
        },
      });
      setSampleDecisions((prev) => ({ ...prev, [sample.id]: decision }));
    } catch (error) {
      setSampleReviewError(
        t("onboardingAffiliate.sampleReviewFailed", { message: errorMessage(error) }),
      );
    } finally {
      setReviewingSampleId(null);
    }
  };

  if (!hasRealShop && !isDemo) {
    return (
      <div className="affiliate-quickstart-wizard">
        <TkAlert
          tone="info"
          title={t("onboardingAffiliate.wizardTitle")}
          actions={
            <TkButton variant="primary" size="sm" onClick={() => setDemoModeActive(true)}>
              {t("onboardingAffiliate.enableDemoCta", { shopName: DEMO_STORE_FIXTURE.shopName })}
            </TkButton>
          }
        >
          {t("onboardingAffiliate.noShopNotice")}
        </TkAlert>
      </div>
    );
  }

  return (
    <div className="affiliate-quickstart-wizard">
      <div className="affiliate-quickstart-header">
        <div className="affiliate-quickstart-results-header">
          <p className="affiliate-quickstart-subtitle">{t("onboardingAffiliate.wizardSubtitle")}</p>
          {isDemo && (
            <TkBadge tone="warning" dot>
              {t("onboardingAffiliate.readOnlyDemoBadge")}
            </TkBadge>
          )}
        </div>

        <div className="affiliate-quickstart-steps" role="list">
          {(
            [
              [1, t("onboardingAffiliate.step1Short")],
              [2, t("onboardingAffiliate.step2Short")],
              [3, t("onboardingAffiliate.step3Short")],
            ] as const
          ).map(([stepNumber, label]) => (
            <div
              key={stepNumber}
              role="listitem"
              className={`affiliate-quickstart-step-pill${step === stepNumber ? " is-active" : ""}${step > stepNumber ? " is-done" : ""}`}
            >
              <span>{label}</span>
              <TkBadge
                tone={step > stepNumber ? "success" : step === stepNumber ? "accent" : "neutral"}
              >
                {step > stepNumber ? "✓" : String(stepNumber)}
              </TkBadge>
            </div>
          ))}
        </div>
      </div>

      <div className="affiliate-quickstart-body">
        {step === 1 && (
          <TkPanel variant="framed" padding="md">
            <div className="affiliate-quickstart-dm-box">
              <h3 className="affiliate-quickstart-section-heading">
                {t("onboardingAffiliate.step1Title")}
              </h3>

              {!isDemo && shops.length > 1 && (
                <TkSelect
                  label={t("onboardingAffiliate.shopLabel")}
                  value={activeShop?.id ?? ""}
                  onChange={(event) => setSelectedShopId(event.target.value)}
                >
                  {shops.map((shop) => (
                    <option key={shop.id} value={shop.id}>
                      {shop.alias?.trim() || shop.shopName?.trim() || shop.id} (
                      {shop.region ?? "US"})
                    </option>
                  ))}
                </TkSelect>
              )}

              <p className="affiliate-quickstart-subtitle">
                {t("onboardingAffiliate.selectProductHint")}
              </p>

              {!isDemo && productsQuery.loading && availableProducts.length === 0 ? (
                <TkLoadingState label={t("onboardingAffiliate.productsLoading")} />
              ) : availableProducts.length === 0 ? (
                <TkAlert tone="warning">{t("onboardingAffiliate.noProductsFallback")}</TkAlert>
              ) : (
                <div className="affiliate-quickstart-product-grid">
                  {availableProducts.map((product) => {
                    const selected = selectedProduct?.productId === product.productId;
                    return (
                      <button
                        key={product.productId}
                        type="button"
                        aria-pressed={selected}
                        className={`affiliate-quickstart-product-card${selected ? " is-selected" : ""}`}
                        onClick={() => selectProduct(product)}
                      >
                        <span className="affiliate-quickstart-product-title">{product.title}</span>
                        <span className="affiliate-quickstart-product-meta">
                          {[product.priceLabel, product.category].filter(Boolean).join(" · ") ||
                            product.productId}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <TkField
                label={t("onboardingAffiliate.commissionLabel")}
                type="number"
                min={1}
                max={80}
                value={commissionRate}
                onChange={(event) => setCommissionRate(event.target.value)}
              />

              <div className="affiliate-quickstart-brief-card">
                <div className="affiliate-quickstart-dm-header">
                  <div>
                    <h4 className="affiliate-quickstart-section-heading">
                      {t("onboardingAffiliate.aiSellingPointsTitle")}
                    </h4>
                    <p className="affiliate-quickstart-subtitle">
                      {t("onboardingAffiliate.briefSummaryLabel")}
                    </p>
                  </div>
                  <div className="affiliate-quickstart-badge-row">
                    {knowledgeSavedForProduct && selectedProduct?.title && (
                      <TkBadge tone="success">
                        {t("onboardingAffiliate.knowledgeLinkedNotice", {
                          product: selectedProduct.title,
                        })}
                      </TkBadge>
                    )}
                    <TkButton
                      variant="secondary"
                      size="sm"
                      onClick={() => setBriefExpanded((prev) => !prev)}
                    >
                      {briefExpanded
                        ? t("onboardingAffiliate.collapseBrief")
                        : t("onboardingAffiliate.expandBrief")}
                    </TkButton>
                  </div>
                </div>

                {!briefExpanded ? (
                  <ul className="affiliate-quickstart-brief-bullets">
                    <li>
                      <strong>{t("onboardingAffiliate.sellingPointCore")}:</strong>{" "}
                      {brief.coreBenefits}
                    </li>
                    <li>
                      <strong>{t("onboardingAffiliate.sellingPointAudience")}:</strong>{" "}
                      {brief.targetAudience}
                    </li>
                    <li>
                      <strong>{t("onboardingAffiliate.sellingPointShooting")}:</strong>{" "}
                      {brief.shootingAngle}
                    </li>
                    <li>
                      <strong>{t("onboardingAffiliate.sellingPointForbidden")}:</strong>{" "}
                      {brief.forbiddenClaims}
                    </li>
                  </ul>
                ) : (
                  <div className="affiliate-quickstart-brief-grid">
                    <label className="affiliate-quickstart-field-label">
                      <span>{t("onboardingAffiliate.sellingPointCore")}</span>
                      <textarea
                        className="affiliate-quickstart-textarea"
                        value={brief.coreBenefits}
                        onChange={(event) =>
                          setBrief((prev) => ({ ...prev, coreBenefits: event.target.value }))
                        }
                      />
                    </label>
                    <label className="affiliate-quickstart-field-label">
                      <span>{t("onboardingAffiliate.sellingPointAudience")}</span>
                      <textarea
                        className="affiliate-quickstart-textarea"
                        value={brief.targetAudience}
                        onChange={(event) =>
                          setBrief((prev) => ({ ...prev, targetAudience: event.target.value }))
                        }
                      />
                    </label>
                    <label className="affiliate-quickstart-field-label">
                      <span>{t("onboardingAffiliate.sellingPointShooting")}</span>
                      <textarea
                        className="affiliate-quickstart-textarea"
                        value={brief.shootingAngle}
                        onChange={(event) =>
                          setBrief((prev) => ({ ...prev, shootingAngle: event.target.value }))
                        }
                      />
                    </label>
                    <label className="affiliate-quickstart-field-label">
                      <span>{t("onboardingAffiliate.sellingPointForbidden")}</span>
                      <textarea
                        className="affiliate-quickstart-textarea"
                        value={brief.forbiddenClaims}
                        onChange={(event) =>
                          setBrief((prev) => ({ ...prev, forbiddenClaims: event.target.value }))
                        }
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>
          </TkPanel>
        )}

        {step === 2 && (
          <TkPanel variant="framed" padding="md">
            <div className="affiliate-quickstart-dm-box">
              <h3 className="affiliate-quickstart-section-heading">
                {t("onboardingAffiliate.step2Title")}
              </h3>

              <p className="affiliate-quickstart-subtitle">
                {t("onboardingAffiliate.strategyTitle")}
              </p>
              <div className="affiliate-quickstart-preset-grid">
                {STRATEGY_PRESETS.map((preset) => {
                  const selected = selectedPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={selected}
                      className={`affiliate-quickstart-preset-card${selected ? " is-selected" : ""}`}
                      onClick={() => setSelectedPreset(preset.id)}
                    >
                      <span className="affiliate-quickstart-preset-title">{t(preset.titleKey)}</span>
                      <span className="affiliate-quickstart-preset-desc">{t(preset.descKey)}</span>
                    </button>
                  );
                })}
              </div>

              <div className="affiliate-quickstart-badge-row">
                <TkBadge tone="info" dot>
                  {t("onboardingAffiliate.outreachLanguageLocked", {
                    language: activeRegionProfile.languageLabel,
                    region: activeRegionProfile.region,
                  })}
                </TkBadge>
              </div>

              <div className="affiliate-quickstart-dm-split">
                <div className="affiliate-quickstart-dm-box">
                  <div className="affiliate-quickstart-dm-header">
                    <span className="affiliate-quickstart-field-label">
                      {t("onboardingAffiliate.nativeTemplateLabel", {
                        language: activeRegionProfile.languageLabel,
                      })}
                    </span>
                    <TkButton
                      variant="secondary"
                      size="sm"
                      disabled={generatingTemplate}
                      onClick={() => {
                        const nextVariant = templateVariant + 1;
                        setTemplateVariant(nextVariant);
                        void requestOrFallbackTemplate(nextVariant);
                      }}
                    >
                      {generatingTemplate
                        ? t("onboardingAffiliate.generatingTemplate")
                        : t("onboardingAffiliate.regenerateTemplate")}
                    </TkButton>
                  </div>
                  <textarea
                    aria-label={t("onboardingAffiliate.nativeTemplateLabel", {
                      language: activeRegionProfile.languageLabel,
                    })}
                    className="affiliate-quickstart-textarea"
                    rows={4}
                    value={templateText}
                    onChange={(event) => setTemplateText(event.target.value)}
                  />
                </div>

                <div className="affiliate-quickstart-dm-box">
                  <span className="affiliate-quickstart-field-label">
                    {t("onboardingAffiliate.chineseTranslationLabel")}
                  </span>
                  <div className="affiliate-quickstart-translation-box">
                    {templateChineseSummary}
                  </div>
                </div>
              </div>
            </div>
          </TkPanel>
        )}

        {step === 3 && !isDemo && (
          <div className="affiliate-quickstart-dm-box">
            {prerequisiteNotices.length > 0 && (
              <TkAlert tone="warning" title={t("onboardingAffiliate.prerequisiteNoticeTitle")}>
                {prerequisiteNotices.join(" · ")}
              </TkAlert>
            )}

            <TkPanel variant="framed" padding="md">
              <div className="affiliate-quickstart-dm-box">
                <div className="affiliate-quickstart-results-header">
                  <h3 className="affiliate-quickstart-section-heading">
                    {t("onboardingAffiliate.productionConfirmTitle")}
                  </h3>
                  <TkBadge tone="success">
                    {t("onboardingAffiliate.liveCampaignCreated", {
                      name: createdCampaignName ?? selectedProduct?.title ?? "",
                    })}
                  </TkBadge>
                </div>

                <p className="affiliate-quickstart-subtitle">
                  {t("onboardingAffiliate.productionConfirmDesc", {
                    region: activeRegionProfile.region,
                    timezone: activeTimezone,
                  })}
                </p>

                <div className="affiliate-quickstart-prod-grid">
                  <div className="affiliate-quickstart-prod-item">
                    <small>{t("onboardingAffiliate.productionProductLabel")}</small>
                    <strong>{selectedProduct?.title ?? "—"}</strong>
                  </div>
                  <div className="affiliate-quickstart-prod-item">
                    <small>{t("onboardingAffiliate.productionCommissionLabel")}</small>
                    <strong>{commissionRate || "15"}%</strong>
                  </div>
                  <div className="affiliate-quickstart-prod-item">
                    <small>{t("onboardingAffiliate.productionRegionWindowLabel")}</small>
                    <strong>
                      {activeRegionProfile.region} · {activeTimezone} (08:00–22:00)
                    </strong>
                  </div>
                  <div className="affiliate-quickstart-prod-item">
                    <small>{t("onboardingAffiliate.productionLiveMatchedLabel")}</small>
                    <strong>{liveCreatorRows.length}</strong>
                  </div>
                </div>

                {liveCreatorRows.length > 0 && (
                  <div className="affiliate-quickstart-creator-grid">
                    {liveCreatorRows.map((creator) => (
                      <div
                        key={creator.id}
                        className={`affiliate-quickstart-creator-card${creator.decision === "filtered" ? " is-filtered" : ""}`}
                      >
                        <div className="affiliate-quickstart-creator-top">
                          <div className="affiliate-quickstart-creator-name">
                            <strong>{creator.nickname}</strong>
                            <small>{creator.username}</small>
                          </div>
                          <TkBadge tone={creator.decision === "qualified" ? "success" : "warning"}>
                            {creator.decision === "qualified" ? "✅" : "🚫"}
                          </TkBadge>
                        </div>
                        <p className="affiliate-quickstart-reason">{creator.reason}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TkPanel>

            <TkPanel variant="framed" padding="md">
              <div className="affiliate-quickstart-dm-box">
                <h3 className="affiliate-quickstart-section-heading">
                  {t("onboardingAffiliate.productionSamplesTitle")}
                </h3>

                {sampleReviewError && <TkAlert tone="danger">{sampleReviewError}</TkAlert>}

                {samplePageQuery.loading ? (
                  <TkLoadingState label={t("common.loading")} />
                ) : pendingSamples.length === 0 ? (
                  <TkAlert tone="info">{t("onboardingAffiliate.noPendingSamples")}</TkAlert>
                ) : (
                  <div className="affiliate-quickstart-sample-grid">
                    {pendingSamples.map((sample) => {
                      const decision = sampleDecisions[sample.id];
                      const busy = reviewingSampleId === sample.id;
                      return (
                        <div key={sample.id} className="affiliate-quickstart-sample-card">
                          <div className="affiliate-quickstart-creator-top">
                            <div className="affiliate-quickstart-creator-name">
                              <strong>{sample.creatorName}</strong>
                              <small>
                                {sample.creatorUsername} · {sample.productTitle}
                              </small>
                            </div>
                            <TkBadge
                              tone={sample.aiRecommendation === "approve" ? "success" : "warning"}
                            >
                              {sample.aiRecommendation === "approve"
                                ? t("onboardingAffiliate.aiSuggestApprove")
                                : t("onboardingAffiliate.aiSuggestReject")}
                            </TkBadge>
                          </div>

                          <div className="affiliate-quickstart-metrics-row">
                            {sample.gmv30dUsd != null && (
                              <span>
                                {t("onboardingAffiliate.gmv30dLabel")}: $
                                {sample.gmv30dUsd.toLocaleString()}
                              </span>
                            )}
                            {sample.fulfillmentRatePercent != null && (
                              <span>
                                {t("onboardingAffiliate.fulfillmentRateLabel")}:{" "}
                                {sample.fulfillmentRatePercent}%
                              </span>
                            )}
                          </div>

                          <p className="affiliate-quickstart-reason">{sample.aiReason}</p>

                          <div className="affiliate-quickstart-sample-actions">
                            {decision ? (
                              <TkBadge tone={decision === "approved" ? "success" : "neutral"}>
                                {decision === "approved"
                                  ? t("onboardingAffiliate.sampleApproved")
                                  : t("onboardingAffiliate.sampleRejected")}
                              </TkBadge>
                            ) : (
                              <>
                                <TkButton
                                  variant="primary"
                                  size="sm"
                                  disabled={busy}
                                  onClick={() => void handleSampleDecision(sample, "approved")}
                                >
                                  {t("onboardingAffiliate.approveSample")}
                                </TkButton>
                                <TkButton
                                  variant="secondary"
                                  size="sm"
                                  disabled={busy}
                                  onClick={() => void handleSampleDecision(sample, "rejected")}
                                >
                                  {t("onboardingAffiliate.rejectSample")}
                                </TkButton>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </TkPanel>
          </div>
        )}

        {step === 3 && isDemo && (
          <div className="affiliate-quickstart-dm-box">
            <TkAlert tone="info">
              {t("onboardingAffiliate.demoModeNotice", { shopName: DEMO_STORE_FIXTURE.shopName })}
            </TkAlert>

            <div className="affiliate-quickstart-results-header">
              <TkTabs
                label={t("onboardingAffiliate.demoPreviewLabel")}
                value={demoResultTab}
                onChange={(next) => setDemoResultTab(next as DemoResultTab)}
                items={[
                  {
                    id: "creators",
                    label: t("onboardingAffiliate.demoTabCreators"),
                    count: demoScreeningCards.length,
                  },
                  {
                    id: "samples",
                    label: t("onboardingAffiliate.demoTabSamples"),
                    count: pendingSamples.length,
                  },
                ]}
              />
              <TkBadge tone="warning">{t("onboardingAffiliate.demoPreviewLabel")}</TkBadge>
            </div>

            {demoResultTab === "creators" ? (
              <TkPanel variant="framed" padding="md">
                <div className="affiliate-quickstart-dm-box">
                  <div className="affiliate-quickstart-results-header">
                    <h3 className="affiliate-quickstart-section-heading">
                      {t("onboardingAffiliate.previewTitle")}
                    </h3>
                    <div className="affiliate-quickstart-badge-row">
                      <TkBadge tone="success">
                        {t("onboardingAffiliate.qualifiedCount", {
                          count: qualifiedDemoCreators.length,
                        })}
                      </TkBadge>
                      <TkBadge tone="warning">
                        {t("onboardingAffiliate.filteredCount", {
                          count: filteredDemoCreators.length,
                        })}
                      </TkBadge>
                    </div>
                  </div>

                  <TkAlert tone="info">
                    {t("onboardingAffiliate.scheduleNotice", {
                      region: activeRegionProfile.region,
                      timezone: activeTimezone,
                    })}
                  </TkAlert>

                  <div className="affiliate-quickstart-creator-grid">
                    {demoScreeningCards.map((creator) => (
                      <div
                        key={creator.id}
                        className={`affiliate-quickstart-creator-card${creator.decision === "filtered" ? " is-filtered" : ""}`}
                      >
                        <div className="affiliate-quickstart-creator-top">
                          <div className="affiliate-quickstart-creator-name">
                            <strong>{creator.nickname}</strong>
                            <small>{creator.username}</small>
                          </div>
                          <TkBadge tone={creator.decision === "qualified" ? "success" : "warning"}>
                            {creator.decision === "qualified" ? "✅" : "🚫"}
                          </TkBadge>
                        </div>

                        <div className="affiliate-quickstart-metrics-row">
                          <span>
                            {t("onboardingAffiliate.followersLabel")}:{" "}
                            {formatCompactNumber(creator.followerCount)}
                          </span>
                          <span>
                            {t("onboardingAffiliate.avgViewsLabel")}:{" "}
                            {formatCompactNumber(creator.avgVideoViews)}
                          </span>
                          <span>
                            {t("onboardingAffiliate.gmv30dLabel")}: $
                            {creator.gmv30dUsd.toLocaleString()}
                          </span>
                          <span>
                            {t("onboardingAffiliate.fulfillmentRateLabel")}:{" "}
                            {creator.fulfillmentRatePercent}%
                          </span>
                        </div>

                        <p className="affiliate-quickstart-reason">
                          <strong>
                            {creator.decision === "qualified"
                              ? t("onboardingAffiliate.aiReasonLabel")
                              : t("onboardingAffiliate.filterReasonLabel")}
                            :
                          </strong>{" "}
                          {creator.reason}
                        </p>

                        {creator.outreachMessage && (
                          <div className="affiliate-quickstart-dm-preview">
                            <strong>{t("onboardingAffiliate.outreachDraftLabel")}:</strong>{" "}
                            {creator.outreachMessage}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </TkPanel>
            ) : (
              <TkPanel variant="framed" padding="md">
                <div className="affiliate-quickstart-dm-box">
                  <h3 className="affiliate-quickstart-section-heading">
                    {t("onboardingAffiliate.sampleCardsTitle")}
                  </h3>
                  <div className="affiliate-quickstart-sample-grid">
                    {pendingSamples.map((sample) => {
                      const decision = sampleDecisions[sample.id];
                      return (
                        <div key={sample.id} className="affiliate-quickstart-sample-card">
                          <div className="affiliate-quickstart-creator-top">
                            <div className="affiliate-quickstart-creator-name">
                              <strong>{sample.creatorName}</strong>
                              <small>
                                {sample.creatorUsername} · {sample.productTitle}
                              </small>
                            </div>
                            <TkBadge
                              tone={sample.aiRecommendation === "approve" ? "success" : "warning"}
                            >
                              {sample.aiRecommendation === "approve"
                                ? t("onboardingAffiliate.aiSuggestApprove")
                                : t("onboardingAffiliate.aiSuggestReject")}
                            </TkBadge>
                          </div>

                          <div className="affiliate-quickstart-metrics-row">
                            {sample.followerCount != null && (
                              <span>
                                {t("onboardingAffiliate.followersLabel")}:{" "}
                                {formatCompactNumber(sample.followerCount)}
                              </span>
                            )}
                            {sample.gmv30dUsd != null && (
                              <span>
                                {t("onboardingAffiliate.gmv30dLabel")}: $
                                {sample.gmv30dUsd.toLocaleString()}
                              </span>
                            )}
                            {sample.fulfillmentRatePercent != null && (
                              <span>
                                {t("onboardingAffiliate.fulfillmentRateLabel")}:{" "}
                                {sample.fulfillmentRatePercent}%
                              </span>
                            )}
                          </div>

                          <p className="affiliate-quickstart-reason">{sample.aiReason}</p>

                          <div className="affiliate-quickstart-sample-actions">
                            {decision ? (
                              <TkBadge tone={decision === "approved" ? "success" : "neutral"}>
                                {decision === "approved"
                                  ? t("onboardingAffiliate.sampleApproved")
                                  : t("onboardingAffiliate.sampleRejected")}
                              </TkBadge>
                            ) : (
                              <>
                                <TkButton
                                  variant="primary"
                                  size="sm"
                                  onClick={() => void handleSampleDecision(sample, "approved")}
                                >
                                  {t("onboardingAffiliate.approveSample")}
                                </TkButton>
                                <TkButton
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => void handleSampleDecision(sample, "rejected")}
                                >
                                  {t("onboardingAffiliate.rejectSample")}
                                </TkButton>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </TkPanel>
            )}
          </div>
        )}
      </div>

      <div className="affiliate-quickstart-footer">
        {step === 1 && (
          <>
            <span />
            <TkButton
              variant="primary"
              disabled={!selectedProduct || savingKnowledge}
              onClick={() => void handleStep1Next()}
            >
              {savingKnowledge
                ? t("onboardingAffiliate.savingKnowledge")
                : t("onboardingAffiliate.nextStep")}
            </TkButton>
          </>
        )}

        {step === 2 && (
          <>
            <TkButton variant="secondary" onClick={() => setStep(1)}>
              {t("onboardingAffiliate.prevStep")}
            </TkButton>
            <TkButton variant="primary" disabled={launching} onClick={() => void handleLaunch()}>
              {launching
                ? t("onboardingAffiliate.launchingCampaign")
                : t("onboardingAffiliate.launchCampaign")}
            </TkButton>
          </>
        )}

        {step === 3 && (
          <>
            <TkButton variant="secondary" onClick={() => setStep(2)}>
              {t("onboardingAffiliate.prevStep")}
            </TkButton>
            <div className="affiliate-quickstart-badge-row">
              {isDemo ? (
                <>
                  {onClose && (
                    <TkButton variant="secondary" onClick={onClose}>
                      {t("onboardingAffiliate.demoStayOnPageCta")}
                    </TkButton>
                  )}
                  <TkButton
                    variant="primary"
                    onClick={() => {
                      setDemoModeActive(false);
                      setFirstRunModalDismissed(false);
                      onClose?.();
                    }}
                  >
                    {t("onboardingAffiliate.demoConnectRealShopCta")}
                  </TkButton>
                </>
              ) : (
                onClose && (
                  <TkButton variant="primary" onClick={onClose}>
                    {t("onboardingAffiliate.finishWizard")}
                  </TkButton>
                )
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
