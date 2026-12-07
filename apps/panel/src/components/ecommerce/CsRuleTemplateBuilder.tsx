import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkPanel,
  TkSegmented,
  TkSwitch,
} from "../design-system/index.js";
import {
  GuidedFocus,
  type GuidedCoachCardProps,
} from "../onboarding/GuidedCoach.js";
import "./CsRuleTemplateBuilder.css";

export type CategoryKey = "beauty" | "apparel" | "home" | "electronics" | "general";
export type RefundCapKey = "zero" | "upTo15" | "upTo30";

export const CATEGORY_KEYS: readonly CategoryKey[] = [
  "beauty",
  "apparel",
  "home",
  "electronics",
  "general",
];

export interface CsRuleTemplateMeta {
  category: CategoryKey;
  refundCap: RefundCapKey;
  askPhotosFirst: boolean;
  freezeOnThreat: boolean;
}

export interface CsEscalationTriggers {
  overCapOrAfterSale: boolean;
  damagedNeedsPhoto: boolean;
  angryOrThreat: boolean;
  missingProductOrLogistics: boolean;
}

export const DEFAULT_CS_ESCALATION_TRIGGERS: CsEscalationTriggers = {
  overCapOrAfterSale: true,
  damagedNeedsPhoto: true,
  angryOrThreat: true,
  missingProductOrLogistics: true,
};

const ESCALATION_SECTION_HEADER = "【转人工触发条件】";

/**
 * Formats the selected human-escalation trigger conditions into a structured prompt section.
 */
export function synthesizeEscalationTriggersBlock(triggers: CsEscalationTriggers): string {
  const lines: string[] = [];
  if (triggers.overCapOrAfterSale) {
    lines.push("- 超出补偿上限或售后规则允许范围的退款/补偿要求，立即转人工确认。");
  }
  if (triggers.damagedNeedsPhoto) {
    lines.push("- 买家反馈破损、少件或发错货时，先请买家提供照片凭证并转人工核实，不擅自赔付。");
  }
  if (triggers.angryOrThreat) {
    lines.push("- 买家情绪激动、威胁 1 星差评或平台投诉时，停止自动承诺并第一时间转人工处理。");
  }
  if (triggers.missingProductOrLogistics) {
    lines.push("- 商品规格、库存或物流异常信息无法从系统核实时，转人工核查后再回复买家。");
  }
  if (lines.length === 0) {
    return `${ESCALATION_SECTION_HEADER}\n- 买家明确要求人工客服或遇到常规规则未覆盖的特殊情况时转人工。`;
  }
  return `${ESCALATION_SECTION_HEADER}\n${lines.join("\n")}`;
}

/**
 * Inserts or replaces the structured escalation-trigger block inside a CS business prompt.
 */
export function mergeEscalationTriggersIntoPrompt(
  prompt: string,
  triggers: CsEscalationTriggers,
): string {
  const block = synthesizeEscalationTriggersBlock(triggers);
  const trimmed = prompt.trim();
  if (!trimmed) return block;
  const markerIndex = trimmed.indexOf(ESCALATION_SECTION_HEADER);
  if (markerIndex >= 0) {
    const prefix = trimmed.slice(0, markerIndex).trimEnd();
    return prefix ? `${prefix}\n\n${block}` : block;
  }
  return `${trimmed}\n\n${block}`;
}

/**
 * Reads previously saved escalation triggers from a prompt's structured section if present.
 */
export function parseEscalationTriggersFromPrompt(prompt: string): CsEscalationTriggers {
  const markerIndex = prompt.indexOf(ESCALATION_SECTION_HEADER);
  if (markerIndex < 0) return { ...DEFAULT_CS_ESCALATION_TRIGGERS };
  const section = prompt.slice(markerIndex);
  return {
    overCapOrAfterSale: section.includes("超出补偿上限或售后规则"),
    damagedNeedsPhoto: section.includes("破损、少件或发错货"),
    angryOrThreat: section.includes("情绪激动、威胁 1 星差评"),
    missingProductOrLogistics: section.includes("商品规格、库存或物流异常"),
  };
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

export type CsRuleTemplateGuidedField = "category" | "refundCap" | "redlines";

export interface CsRuleTemplateBuilderProps {
  /** Initial store category selection. */
  defaultCategory?: CategoryKey;
  /** Initial refund cap selection. */
  defaultRefundCap?: RefundCapKey;
  /** Initial damaged-item photo-first toggle. */
  defaultAskPhotosFirst?: boolean;
  /** Initial angry-buyer/1-star freeze toggle. */
  defaultFreezeOnThreat?: boolean;
  /**
   * "immediate": every selection change immediately calls `onApplyPrompt`.
   * "manual": user previews the 3-rule summary and clicks "Apply template" to invoke `onApplyPrompt`.
   */
  applyMode?: "immediate" | "manual";
  /** When true, renders a compact collapsible header so settings drawers stay uncluttered. */
  collapsible?: boolean;
  /** Initial expanded state when `collapsible` is true. Defaults to false. */
  defaultExpanded?: boolean;
  /** Called with the synthesized Chinese businessPrompt and current selections. */
  onApplyPrompt: (prompt: string, meta: CsRuleTemplateMeta) => void;
  /** Optional callback whenever structured selections change (even in manual mode). */
  onSelectionChange?: (meta: CsRuleTemplateMeta) => void;
  /** When set, highlights only that single configuration block with GuidedFocus for sequential onboarding. */
  activeGuidedField?: CsRuleTemplateGuidedField | null;
  /** Interactive coach card attached to the single active guided field. */
  guidedCoach?: GuidedCoachCardProps;
  /** Optional test id for the root container. */
  testId?: string;
}

export function CsRuleTemplateBuilder({
  defaultCategory = "general",
  defaultRefundCap = "zero",
  defaultAskPhotosFirst = true,
  defaultFreezeOnThreat = true,
  applyMode = "immediate",
  collapsible = false,
  defaultExpanded = false,
  activeGuidedField = null,
  guidedCoach,
  onApplyPrompt,
  onSelectionChange,
  testId = "cs-rule-template-builder",
}: CsRuleTemplateBuilderProps) {
  const { t } = useTranslation();
  const bodyId = useId();
  const [expanded, setExpanded] = useState(!collapsible || defaultExpanded);
  const [category, setCategory] = useState<CategoryKey>(defaultCategory);
  const [refundCap, setRefundCap] = useState<RefundCapKey>(defaultRefundCap);
  const [askPhotosFirst, setAskPhotosFirst] = useState(defaultAskPhotosFirst);
  const [freezeOnThreat, setFreezeOnThreat] = useState(defaultFreezeOnThreat);

  function buildPrompt(meta: CsRuleTemplateMeta): string {
    return synthesizeBusinessPrompt({
      categoryLabel: t(`onboardingCs.categories.${meta.category}`),
      refundCap: meta.refundCap,
      askPhotosFirst: meta.askPhotosFirst,
      freezeOnThreat: meta.freezeOnThreat,
    });
  }

  function handleUpdate(next: CsRuleTemplateMeta) {
    setCategory(next.category);
    setRefundCap(next.refundCap);
    setAskPhotosFirst(next.askPhotosFirst);
    setFreezeOnThreat(next.freezeOnThreat);
    onSelectionChange?.(next);
    if (applyMode === "immediate") {
      onApplyPrompt(buildPrompt(next), next);
    }
  }

  function handleApplyCurrent() {
    const meta: CsRuleTemplateMeta = {
      category,
      refundCap,
      askPhotosFirst,
      freezeOnThreat,
    };
    onApplyPrompt(buildPrompt(meta), meta);
  }

  const refundCapSummaryLabel =
    refundCap === "zero"
      ? t("onboardingCs.refundCapZero")
      : refundCap === "upTo15"
        ? t("onboardingCs.refundCap15")
        : t("onboardingCs.refundCap30");

  const categoryGuided = activeGuidedField === "category";
  const refundCapGuided = activeGuidedField === "refundCap";
  const redlinesGuided = activeGuidedField === "redlines";

  const body = (
    <div id={bodyId} className="cs-rule-builder-body">
      <GuidedFocus
        active={categoryGuided}
        label={t("onboardingCs.focusCategory")}
        placement="top"
        autoScroll
        coach={categoryGuided ? guidedCoach : undefined}
        className={categoryGuided ? "cs-rule-builder-focus-slot" : undefined}
      >
        <div className="cs-rule-builder-field">
          <div className="cs-rule-builder-label">
            <span>{t("onboardingCs.categoryLabel")}</span>
          </div>
          <div
            className="cs-rule-builder-pill-group"
            role="group"
            aria-label={t("onboardingCs.categoryLabel")}
          >
            {CATEGORY_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={category === key}
                className={`cs-rule-builder-pill${category === key ? " is-selected" : ""}`}
                onClick={() =>
                  handleUpdate({
                    category: key,
                    refundCap,
                    askPhotosFirst,
                    freezeOnThreat,
                  })
                }
              >
                {t(`onboardingCs.categories.${key}`)}
              </button>
            ))}
          </div>
        </div>
      </GuidedFocus>

      <GuidedFocus
        active={refundCapGuided}
        label={t("onboardingCs.focusRefundCap")}
        placement="top"
        autoScroll
        coach={refundCapGuided ? guidedCoach : undefined}
        className={refundCapGuided ? "cs-rule-builder-focus-slot" : undefined}
      >
        <div className="cs-rule-builder-field">
          <div className="cs-rule-builder-label">
            <span>{t("onboardingCs.redlineRefundLabel")}</span>
          </div>
          <TkSegmented
            label={t("onboardingCs.redlineRefundLabel")}
            value={refundCap}
            onChange={(value) =>
              handleUpdate({
                category,
                refundCap: value as RefundCapKey,
                askPhotosFirst,
                freezeOnThreat,
              })
            }
            items={[
              { id: "zero", label: t("onboardingCs.refundCapZero") },
              { id: "upTo15", label: t("onboardingCs.refundCap15") },
              { id: "upTo30", label: t("onboardingCs.refundCap30") },
            ]}
          />
        </div>
      </GuidedFocus>

      <GuidedFocus
        active={redlinesGuided}
        label={t("onboardingCs.focusRedlineSwitches")}
        placement="top"
        autoScroll
        coach={redlinesGuided ? guidedCoach : undefined}
        className={redlinesGuided ? "cs-rule-builder-focus-slot" : undefined}
      >
        <TkPanel variant="subtle" padding="sm">
          <div className="cs-rule-builder-switches">
            <TkSwitch
              label={t("onboardingCs.redlineDamagedLabel")}
              description={t("onboardingCs.redlineDamagedDesc")}
              checked={askPhotosFirst}
              onChange={(checked) =>
                handleUpdate({
                  category,
                  refundCap,
                  askPhotosFirst: checked,
                  freezeOnThreat,
                })
              }
            />
            <TkSwitch
              label={t("onboardingCs.redlineAngryLabel")}
              description={t("onboardingCs.redlineAngryDesc")}
              checked={freezeOnThreat}
              onChange={(checked) =>
                handleUpdate({
                  category,
                  refundCap,
                  askPhotosFirst,
                  freezeOnThreat: checked,
                })
              }
            />
          </div>
        </TkPanel>
      </GuidedFocus>

      <TkPanel variant="subtle" padding="sm">
        <div className="cs-rule-builder-summary-wrap">
          <div className="cs-rule-builder-label">
            <span>{t("onboardingCs.ruleSummaryTitle")}</span>
            <TkButton
              size="sm"
              variant={applyMode === "manual" ? "primary" : "ghost"}
              onClick={handleApplyCurrent}
            >
              {applyMode === "manual"
                ? t("onboardingCs.applyRuleTemplate")
                : t("onboardingCs.regeneratePrompt")}
            </TkButton>
          </div>
          <ul className="cs-rule-builder-summary">
            <li>{t("onboardingCs.ruleSummaryRefund", { value: refundCapSummaryLabel })}</li>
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
        </div>
      </TkPanel>
    </div>
  );

  if (!collapsible) {
    return (
      <div className="cs-rule-builder" data-testid={testId}>
        {body}
      </div>
    );
  }

  return (
    <div className="cs-rule-builder cs-rule-builder-collapsible" data-testid={testId}>
      <div className="cs-rule-builder-collapse-head">
        <div className="cs-rule-builder-collapse-copy">
          <strong>{t("onboardingCs.ruleBuilderTitle")}</strong>
          <span>{t("onboardingCs.ruleBuilderSubtitle")}</span>
        </div>
        <TkButton
          size="sm"
          variant="secondary"
          aria-expanded={expanded}
          aria-controls={bodyId}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded
            ? t("onboardingCs.ruleBuilderCollapse")
            : t("onboardingCs.ruleBuilderExpand")}
        </TkButton>
      </div>
      {expanded && body}
    </div>
  );
}
