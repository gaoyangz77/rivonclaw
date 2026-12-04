import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import i18n from "../../i18n/index.js";
import {
  SAMPLE_REVIEW_RULE_FIELD_ORDER,
  conditionText,
  formatRuleNumber,
  understoodCards,
} from "./affiliate-sample-review-rule-text.js";

const { Numeric, Unsupported, AllOf, AnyOf, AtLeast } = GQL.AffiliateSampleReviewRuleNodeKind;
const { Gmv_30D, FollowerCount, FulfillmentRate_90D, ContentCount_30D, UnitsSold } = GQL.AffiliateSampleReviewRuleField;
const { Lte, Lt, Gte, Gt, Eq } = GQL.AffiliateSampleReviewRuleOperator;

type Node = GQL.AffiliateSampleReviewRuleNodeView;

const numeric = (
  field: GQL.AffiliateSampleReviewRuleField,
  operator: GQL.AffiliateSampleReviewRuleOperator,
  value: number,
  extra: Partial<Node> = {},
): Node => ({ kind: Numeric, field, operator, value, ...extra });

const zh = i18n.getFixedT("zh");
const en = i18n.getFixedT("en");

/** Fifty or less GMV in dollars, counted also when the creator has no GMV. */
const gmvInDollars = numeric(Gmv_30D, Lte, 50, { currency: "USD", emptyMatches: true });

/** Two of three: the example the seller sees on the sample review page. */
const twoOfThree: Node = {
  kind: AtLeast,
  count: 2,
  children: [
    numeric(Gmv_30D, Lte, 50, { emptyMatches: true }),
    numeric(FollowerCount, Lte, 2000),
    numeric(FulfillmentRate_90D, Lte, 0.4),
  ],
};

/** A group inside a group, with a condition the platform cannot check. */
const nested: Node = {
  kind: AllOf,
  children: [
    numeric(ContentCount_30D, Lt, 3),
    {
      kind: AnyOf,
      children: [numeric(UnitsSold, Gte, 5), { kind: Unsupported, label: "返货率" }],
    },
  ],
};

describe("conditionText", () => {
  it("reads one condition with its currency and its 'no data counts' mark", () => {
    expect(conditionText(gmvInDollars, zh)).toBe("近 30 天 GMV 不超过 50 USD（没有数据也算）");
    expect(conditionText(gmvInDollars, en)).toBe("30-day GMV is at most 50 USD (a missing value counts too)");
  });

  it("reads 'N of K' with the fulfillment ratio as a percentage", () => {
    expect(conditionText(twoOfThree, zh)).toBe(
      "以下 3 项满足 2 项及以上：近 30 天 GMV 不超过 50（没有数据也算） · 粉丝数 不超过 2000 · 近 90 天履约率 不超过 40%",
    );
    expect(conditionText(twoOfThree, en)).toBe(
      "At least 2 of these 3 hold: 30-day GMV is at most 50 (a missing value counts too) · Follower count is at most 2000 · 90-day fulfillment rate is at most 40%",
    );
  });

  it("brackets a group inside a group and names a condition that cannot be checked", () => {
    expect(conditionText(nested, zh)).toBe(
      "以下条件全部满足：近 30 天发布内容数 低于 3 · （以下条件满足任意一项：销量（件） 至少 5 · 「返货率」（平台不提供这项数据））",
    );
    expect(conditionText(nested, en)).toBe(
      "All of these hold: Content published in 30 days is below 3 · (Any one of these holds: Units sold is at least 5 · \"返货率\" (the platform does not provide this data))",
    );
  });

  it("words every operator", () => {
    const text = (operator: GQL.AffiliateSampleReviewRuleOperator) => conditionText(numeric(FollowerCount, operator, 10), zh);
    expect([Gte, Gt, Lte, Lt, Eq].map(text)).toEqual([
      "粉丝数 至少 10",
      "粉丝数 超过 10",
      "粉丝数 不超过 10",
      "粉丝数 低于 10",
      "粉丝数 等于 10",
    ]);
  });

  it("reads a four-level tree", () => {
    const leaf = numeric(FollowerCount, Lt, 1);
    const tree: Node = {
      kind: AllOf,
      children: [{ kind: AnyOf, children: [{ kind: AtLeast, count: 1, children: [leaf] }] }],
    };
    expect(conditionText(tree, en)).toBe(
      "All of these hold: (Any one of these holds: (At least 1 of these 1 hold: Follower count is below 1))",
    );
  });

  it("does not show a condition the backend sent incomplete", () => {
    expect(() => conditionText({ kind: Numeric, field: Gmv_30D }, en)).toThrow(/incomplete/);
    expect(() => conditionText({ kind: AllOf, children: [] }, en)).toThrow(/no children/);
    expect(() => conditionText({ kind: AtLeast, children: [numeric(FollowerCount, Lt, 1)] }, en)).toThrow(/no count/);
  });
});

describe("formatRuleNumber", () => {
  it("drops float noise", () => {
    expect(formatRuleNumber(0.1 + 0.2)).toBe("0.3");
    expect(formatRuleNumber(2000)).toBe("2000");
    expect(formatRuleNumber(12.5)).toBe("12.5");
  });

  it("shows the ratio of the fulfillment rate as a percentage without noise", () => {
    expect(conditionText(numeric(FulfillmentRate_90D, Lt, 0.1 + 0.2), en)).toBe("90-day fulfillment rate is below 30%");
    expect(conditionText(numeric(FulfillmentRate_90D, Gte, 0.123), en)).toBe("90-day fulfillment rate is at least 12.3%");
  });
});

describe("the data a condition may use", () => {
  it("lists every metric the backend knows, once", () => {
    expect([...SAMPLE_REVIEW_RULE_FIELD_ORDER].sort()).toEqual(Object.values(GQL.AffiliateSampleReviewRuleField).sort());
  });
});

describe("understoodCards", () => {
  const rule = (outcome: GQL.AffiliateSampleReviewRuleOutcome, id = outcome): GQL.AffiliateSampleReviewRuleView => ({
    id,
    outcome,
    when: numeric(FollowerCount, Lt, 1000),
  });
  const content = (
    outcomes: GQL.AffiliateSampleReviewRuleOutcome[],
    automaticExecution: boolean,
    extra: { unsupportedConstraints?: string[]; softDirections?: string[] } = {},
  ) => ({
    rules: outcomes.map((outcome) => rule(outcome)),
    automaticExecution,
    unsupportedConstraints: [],
    softDirections: [],
    ...extra,
  });
  const { Reject, Ignore, Approve, Agent } = GQL.AffiliateSampleReviewRuleOutcome;

  it("says a rejection and an ignore are in force for an account that runs rules automatically", () => {
    const cards = understoodCards(content([Reject, Ignore], true), zh);
    expect(cards.map(({ tone, title, badge }) => [tone, title, badge])).toEqual([
      ["success", "自动拒绝", "已生效 · 不经过 AI 和人工"],
      ["success", "自动忽略", "已生效 · 不经过 AI 和人工"],
    ]);
    expect(cards[0]!.bodies).toEqual(["粉丝数 低于 1000"]);
  });

  it("says the same rules are only advice for the AI when the account has not turned the automatic rules on", () => {
    expect(understoodCards(content([Reject, Ignore], false), zh).map(({ tone, title, badge }) => [tone, title, badge])).toEqual([
      ["info", "拒绝", "仅供 AI 参考（这个账号没有开启自动拒绝）"],
      ["info", "忽略", "仅供 AI 参考（这个账号没有开启自动拒绝）"],
    ]);
  });

  it("never says an approval or a hand-over to the AI is executed, even for an account that runs rules", () => {
    expect(understoodCards(content([Approve, Agent], true), en).map(({ tone, title, badge }) => [tone, title, badge])).toEqual([
      ["info", "Approval", "Advice for the AI only; never approves automatically"],
      ["info", "Left to the AI", "Advice for the AI; never runs automatically"],
    ]);
  });

  it("makes one block of the conditions that cannot be checked and one of the advice, each only when it has content", () => {
    expect(understoodCards(content([], true), en)).toEqual([]);
    const cards = understoodCards(
      content([], true, { unsupportedConstraints: ["no returns", "good lighting"], softDirections: ["Be friendly."] }),
      en,
    );
    expect(cards.map(({ key, tone, title }) => [key, tone, title])).toEqual([
      ["unsupported", "warning", "Conditions that cannot be checked"],
      ["soft", "info", "Left to the AI"],
    ]);
    expect(cards[0]!.badge).toBe("Not used in any decision");
    expect(cards[0]!.bodies).toEqual([
      "\"no returns\": the platform does not provide this data. Rewrite it with the data listed above.",
      "\"good lighting\": the platform does not provide this data. Rewrite it with the data listed above.",
    ]);
    expect(cards[1]!.bodies).toEqual(["Be friendly."]);
  });
});
