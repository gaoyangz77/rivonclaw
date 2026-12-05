import type { TFunction } from "i18next";
import { GQL } from "@rivonclaw/core";

/**
 * The plain-language reading of a compiled sample review rule (ADR-143), for the seller. Pure: the
 * tree comes from the backend (`AffiliateSampleReviewRuleNodeView`), the words from the panel's
 * translations under `shopSettings.groups.affiliateSampleReviewInstructions.understood`.
 *
 * A node the backend should never send (a numeric condition without its metric, a group without
 * children) throws instead of being skipped: a rule shown with a condition missing would tell the
 * seller something that is not what runs.
 */
const STEM = "shopSettings.groups.affiliateSampleReviewInstructions.understood";

const { Numeric, Unsupported, AllOf, AnyOf, AtLeast } = GQL.AffiliateSampleReviewRuleNodeKind;
const { FulfillmentRate_90D } = GQL.AffiliateSampleReviewRuleField;

/** The metrics a condition may use, in the order the seller is told about them. */
export const SAMPLE_REVIEW_RULE_FIELD_ORDER: readonly GQL.AffiliateSampleReviewRuleField[] = [
  GQL.AffiliateSampleReviewRuleField.FollowerCount,
  GQL.AffiliateSampleReviewRuleField.Gmv_30D,
  GQL.AffiliateSampleReviewRuleField.ContentCount_30D,
  GQL.AffiliateSampleReviewRuleField.FulfillmentRate_90D,
  GQL.AffiliateSampleReviewRuleField.MedianShoppableVideoViews_30D,
  GQL.AffiliateSampleReviewRuleField.UnitsSold,
  GQL.AffiliateSampleReviewRuleField.AvgShoppableVideoViews,
];

type RuleNode = GQL.AffiliateSampleReviewRuleNodeView;

/**
 * How an amount of money is written. A shop's own result names its currency ("50 USD"). The account
 * setting is read by shops in several markets, each in its own currency, so there the bare number
 * is shown and the panel says once that the currency follows the shop's market.
 */
export interface ConditionTextOptions {
  showCurrency: boolean;
}

const WITH_CURRENCY: ConditionTextOptions = { showCurrency: true };

/** A number as the seller would write it: no float noise, no exponent. */
export function formatRuleNumber(value: number): string {
  return String(Number(value.toFixed(6)));
}

function numericText(node: RuleNode, t: TFunction, options: ConditionTextOptions): string {
  if (!node.field || !node.operator || typeof node.value !== "number") {
    throw new Error(`Numeric sample review condition is incomplete: ${JSON.stringify(node)}`);
  }
  // The fulfillment rate is a ratio between 0 and 1 (0.4 is 40%).
  const value =
    node.field === FulfillmentRate_90D
      ? `${formatRuleNumber(Math.round(node.value * 10000) / 100)}%`
      : formatRuleNumber(node.value);
  const text = t(`${STEM}.condition.${node.operator}`, {
    field: t(`${STEM}.fields.${node.field}`),
    value: node.currency && options.showCurrency ? `${value} ${node.currency}` : value,
  });
  return node.emptyMatches ? t(`${STEM}.condition.emptyMatches`, { condition: text }) : text;
}

function groupText(node: RuleNode, t: TFunction, options: ConditionTextOptions): string {
  const children = node.children ?? [];
  if (children.length === 0) {
    throw new Error(`Sample review condition group has no children: ${JSON.stringify(node)}`);
  }
  const items = children
    .map((child) => {
      const text = conditionText(child, t, options);
      // A group inside a group is bracketed, so its own separators are not read as the outer one's.
      return child.kind === Numeric || child.kind === Unsupported ? text : t(`${STEM}.group.nested`, { text });
    })
    .join(" · ");
  if (node.kind === AtLeast) {
    if (typeof node.count !== "number") {
      throw new Error(`"At least" sample review condition has no count: ${JSON.stringify(node)}`);
    }
    return t(`${STEM}.group.atLeast`, { total: children.length, count: node.count, items });
  }
  return t(node.kind === AllOf ? `${STEM}.group.allOf` : `${STEM}.group.anyOf`, { items });
}

/** One condition tree as a sentence. */
export function conditionText(node: RuleNode, t: TFunction, options: ConditionTextOptions = WITH_CURRENCY): string {
  switch (node.kind) {
    case Numeric:
      return numericText(node, t, options);
    case Unsupported:
      return t(`${STEM}.unsupported`, { label: node.label ?? "" });
    case AllOf:
    case AnyOf:
    case AtLeast:
      return groupText(node, t, options);
    default:
      throw new Error(`Unknown sample review condition kind: ${String(node.kind)}`);
  }
}

/** One block of "How the system understood it": a rule, the conditions that cannot be checked, or the advice for the AI. */
export interface UnderstoodCard {
  key: string;
  tone: "success" | "info" | "warning";
  title: string;
  /** Whether it takes effect, in the seller's words. */
  badge: string;
  /** One sentence per entry. */
  bodies: string[];
}

const { Reject, Ignore, Approve } = GQL.AffiliateSampleReviewRuleOutcome;

/** The part of the backend's answer the blocks are built from. */
export type RuleSetContent = Pick<
  GQL.AffiliateSampleReviewRuleSetView,
  "rules" | "unsupportedConstraints" | "softDirections" | "automaticExecution"
>;

function ruleCard(
  rule: GQL.AffiliateSampleReviewRuleView,
  automatic: boolean,
  t: TFunction,
  options: ConditionTextOptions,
): UnderstoodCard {
  const body = conditionText(rule.when, t, options);
  // Only a rejection or an ignore is ever executed by itself, and only for an account that has it on.
  if (rule.outcome === Reject || rule.outcome === Ignore) {
    const executed = automatic;
    const name = rule.outcome === Reject ? "reject" : "ignore";
    return {
      key: `rule:${rule.id}`,
      tone: executed ? "success" : "info",
      title: t(`${STEM}.outcome.${executed ? `${name}Auto` : name}`),
      badge: t(`${STEM}.status.${executed ? "applied" : "adviceOnly"}`),
      bodies: [body],
    };
  }
  return {
    key: `rule:${rule.id}`,
    tone: "info",
    title: t(`${STEM}.outcome.${rule.outcome === Approve ? "approve" : "agent"}`),
    badge: t(`${STEM}.status.${rule.outcome === Approve ? "approveAdvice" : "agentAdvice"}`),
    bodies: [body],
  };
}

/**
 * The blocks of "How the system understood it", each only when it has content: the rules, the
 * conditions the platform cannot check (they take no part), and the sentences that are advice to the AI.
 */
export function understoodCards(
  content: RuleSetContent,
  t: TFunction,
  options: ConditionTextOptions = WITH_CURRENCY,
): UnderstoodCard[] {
  const cards = content.rules.map((rule) => ruleCard(rule, content.automaticExecution, t, options));
  if (content.unsupportedConstraints.length > 0) {
    cards.push({
      key: "unsupported",
      tone: "warning",
      title: t(`${STEM}.unsupportedTitle`),
      badge: t(`${STEM}.unsupportedBadge`),
      bodies: content.unsupportedConstraints.map((label) => t(`${STEM}.unsupportedBody`, { label })),
    });
  }
  if (content.softDirections.length > 0) {
    cards.push({
      key: "soft",
      tone: "info",
      title: t(`${STEM}.softTitle`),
      badge: t(`${STEM}.softBadge`),
      bodies: [...content.softDirections],
    });
  }
  return cards;
}

function nodeUsesMoney(node: RuleNode): boolean {
  return (node.kind === Numeric && Boolean(node.currency)) || (node.children ?? []).some(nodeUsesMoney);
}

/** Whether any rule has a condition on an amount of money (one that is judged in a currency). */
export function ruleSetUsesMoney(content: Pick<RuleSetContent, "rules">): boolean {
  return content.rules.some((rule) => nodeUsesMoney(rule.when));
}
