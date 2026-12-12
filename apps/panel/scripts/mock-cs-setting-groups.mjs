// ---------------------------------------------------------------------------
// The Customer Service setting groups that hold a structured value rather than text
// (ADR-139), in memory, for the review mock: refunds and returns, logistics reminders,
// message auto-translation, escalation route and bad-review follow-up. `mock-workbench-review.mjs` hands every
// setting operation to `handleCsGroupOperation` first; it answers the ones that name one of
// these groups and returns null for the rest. A group's value lives per shop next to its
// source (OWN / INHERIT; these groups cannot APPEND), so a following shop shows the default's
// value in the ordinary shop fields the Panel reads. Same pacing as the prompt group: the first
// 25 shops take a value before the mutation returns, a timer applies the rest.
// ---------------------------------------------------------------------------

const SYNC_BATCH = 25;
const DRAIN_BATCH = 3;
const DRAIN_INTERVAL_MS = 2000;

const isWhole = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

const GROUPS = {
  // AI Customer Service (ADR-141): the switch is the shop's own `enabled`. `releaseChatAssignment`
  // is not stored on a shop, so a following shop receives the switch only.
  CS_AI_ENABLED: {
    field: "csAiEnabled",
    inputKey: "csAiEnabled",
    typename: "ShopSettingCsAiEnabledDefault",
    valueTypename: "ShopSettingCsAiEnabled",
    initial: (index) => ({ enabled: index % 5 !== 3, releaseChatAssignment: false }),
    normalize: (input) =>
      typeof input?.enabled === "boolean" && typeof input?.releaseChatAssignment === "boolean"
        ? { enabled: input.enabled, releaseChatAssignment: input.releaseChatAssignment }
        : null,
    isEmpty: () => false,
    forShop: (value) => ({ enabled: value.enabled, releaseChatAssignment: false }),
    toShopFields: (value) => ({ enabled: value.enabled }),
  },
  // Refunds and returns (ADR-167 amendment): the after-sale rules text plus how the AI handles
  // each kind of request, the shop's own `afterSaleRules` and `afterSaleDecisionModes`.
  CS_AFTER_SALE: {
    field: "csAfterSale",
    inputKey: "csAfterSale",
    typename: "ShopSettingCsAfterSaleDefault",
    valueTypename: "CsAfterSaleSetting",
    initial: (index) => ({
      rules: "",
      modes: {
        cancellation: index % 4 === 1 ? "AI_DECIDES" : "HUMAN_APPROVAL",
        returnOrReplacement: "HUMAN_APPROVAL",
        refundOnly: "HUMAN_APPROVAL",
      },
    }),
    normalize: (input) => {
      const modes = input?.modes;
      const isMode = (mode) => mode === "AI_DECIDES" || mode === "HUMAN_APPROVAL";
      return typeof input?.rules === "string" &&
        isMode(modes?.cancellation) &&
        isMode(modes?.returnOrReplacement) &&
        isMode(modes?.refundOnly)
        ? {
            rules: input.rules,
            modes: {
              cancellation: modes.cancellation,
              returnOrReplacement: modes.returnOrReplacement,
              refundOnly: modes.refundOnly,
            },
          }
        : null;
    },
    isEmpty: () => false,
    toShopFields: (value) => ({
      afterSaleRules: value.rules,
      afterSaleDecisionModes: { __typename: "CsAfterSaleDecisionModes", ...value.modes },
    }),
  },
  CS_LOGISTICS_REMINDERS: {
    field: "csLogisticsReminders",
    inputKey: "logisticsReminders",
    typename: "ShopSettingLogisticsRemindersDefault",
    valueTypename: "ShopSettingLogisticsReminders",
    initial: (index) => ({
      pickupReminderEnabled: index % 2 === 0,
      deliveryFailureReminderEnabled: index % 3 === 0,
    }),
    normalize: (input) =>
      typeof input?.pickupReminderEnabled === "boolean" &&
      typeof input?.deliveryFailureReminderEnabled === "boolean"
        ? {
            pickupReminderEnabled: input.pickupReminderEnabled,
            deliveryFailureReminderEnabled: input.deliveryFailureReminderEnabled,
          }
        : null,
    isEmpty: () => false,
    toShopFields: (value) => ({ ...value }),
  },
  CS_MESSAGE_AUTO_TRANSLATION: {
    field: "csMessageAutoTranslation",
    inputKey: "messageAutoTranslation",
    typename: "ShopSettingMessageAutoTranslationDefault",
    valueTypename: null,
    initial: (index) => ["OFF", "ESCALATED", "ALL"][index % 3],
    normalize: (input) => (["OFF", "ESCALATED", "ALL"].includes(input) ? input : null),
    isEmpty: () => false,
    toShopFields: (value) => ({ messageAutoTranslation: value }),
  },
  CS_ESCALATION_ROUTE: {
    field: "csEscalationRoute",
    inputKey: "escalationRoute",
    typename: "ShopSettingEscalationRouteDefault",
    valueTypename: "ShopSettingEscalationRoute",
    initial: (index) =>
      index % 4 === 0
        ? { escalationChannelId: "", escalationRecipientId: "" }
        : { escalationChannelId: "telegram:review-bot", escalationRecipientId: `agent-${index % 2}` },
    normalize: (input) =>
      typeof input?.escalationChannelId === "string" && typeof input?.escalationRecipientId === "string"
        ? {
            escalationChannelId: input.escalationChannelId,
            escalationRecipientId: input.escalationRecipientId,
          }
        : null,
    isEmpty: (value) => value.escalationChannelId === "",
    toShopFields: (value) => ({ ...value }),
  },
  CS_BAD_REVIEW_FOLLOW_UP: {
    field: "csBadReviewFollowUp",
    inputKey: "badReviewFollowUp",
    typename: "ShopSettingBadReviewFollowUpDefault",
    valueTypename: "ReviewOptimizationSettings",
    initial: (index) => ({
      enabled: index % 2 === 0,
      badReviewReachout: {
        enabled: index % 2 === 0,
        mode: index % 4 === 0 ? "MANUAL" : "AI",
        stars: 3,
        recentDays: 7,
        maxAttempts: 3,
      },
    }),
    // Omitted nested fields take the shop defaults, as the backend does.
    normalize: (input) => {
      const reachout = input?.badReviewReachout ?? {};
      const value = {
        enabled: input?.enabled ?? false,
        badReviewReachout: {
          enabled: reachout.enabled ?? false,
          mode: reachout.mode ?? "AI",
          stars: reachout.stars ?? 3,
          recentDays: reachout.recentDays ?? 7,
          maxAttempts: reachout.maxAttempts ?? 3,
        },
      };
      const valid =
        isWhole(value.badReviewReachout.stars, 1, 3) &&
        isWhole(value.badReviewReachout.recentDays, 1, 90) &&
        isWhole(value.badReviewReachout.maxAttempts, 1, 3) &&
        ["AI", "MANUAL"].includes(value.badReviewReachout.mode);
      return valid ? value : null;
    },
    isEmpty: () => false,
    toShopFields: (value) => ({
      reviewOptimization: {
        __typename: "ReviewOptimizationConfig",
        enabled: value.enabled,
        badReviewReachout: { __typename: "BadReviewReachoutConfig", ...value.badReviewReachout },
      },
    }),
  },
};

/**
 * What a shop update (`updateShop` with a Customer Service input) writes into each group, from the
 * input's fields; undefined when the input does not touch the group. The business prompt is the
 * review mock's own and is handled there.
 */
const FROM_SHOP_INPUT = {
  CS_AI_ENABLED: (cs) =>
    typeof cs.enabled === "boolean" ? { enabled: cs.enabled, releaseChatAssignment: false } : undefined,
  CS_AFTER_SALE: (cs, current) =>
    typeof cs.afterSaleRules === "string" || cs.afterSaleDecisionModes
      ? {
          rules: cs.afterSaleRules ?? current.rules,
          modes: cs.afterSaleDecisionModes
            ? {
                cancellation: cs.afterSaleDecisionModes.cancellation,
                returnOrReplacement: cs.afterSaleDecisionModes.returnOrReplacement,
                refundOnly: cs.afterSaleDecisionModes.refundOnly,
              }
            : current.modes,
        }
      : undefined,
  CS_LOGISTICS_REMINDERS: (cs, current) =>
    typeof cs.pickupReminderEnabled === "boolean" || typeof cs.deliveryFailureReminderEnabled === "boolean"
      ? {
          pickupReminderEnabled: cs.pickupReminderEnabled ?? current.pickupReminderEnabled,
          deliveryFailureReminderEnabled: cs.deliveryFailureReminderEnabled ?? current.deliveryFailureReminderEnabled,
        }
      : undefined,
  CS_MESSAGE_AUTO_TRANSLATION: (cs) => cs.messageAutoTranslation ?? undefined,
  CS_ESCALATION_ROUTE: (cs, current) =>
    cs.escalationChannelId !== undefined || cs.escalationRecipientId !== undefined
      ? {
          escalationChannelId: cs.escalationChannelId ?? current.escalationChannelId,
          escalationRecipientId: cs.escalationRecipientId ?? current.escalationRecipientId,
        }
      : undefined,
  CS_BAD_REVIEW_FOLLOW_UP: (cs) =>
    cs.reviewOptimization ? GROUPS.CS_BAD_REVIEW_FOLLOW_UP.normalize(cs.reviewOptimization) ?? undefined : undefined,
};

const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** What a shop holds of a default's value (most groups: all of it). */
const shopValueOf = (group, value) => GROUPS[group].forShop?.(value) ?? structuredClone(value);

// group enum -> { revision, updatedAt, value } | absent
const defaults = new Map();
const revisions = new Map();
// shop object -> { values: Map(group -> value), sources: Map(group -> source) }
const states = new WeakMap();
let shopIndex = new Map();

function stateOf(shop) {
  let state = states.get(shop);
  if (!state) {
    const index = shopIndex.get(shop) ?? 0;
    state = {
      values: new Map(Object.entries(GROUPS).map(([group, spec]) => [group, spec.initial(index)])),
      sources: new Map(),
    };
    states.set(shop, state);
  }
  return state;
}

function sourceOf(shop, group) {
  return stateOf(shop).sources.get(group) ?? { mode: "OWN", addition: null, appliedRevision: 0 };
}

function refuse(code, message) {
  return { errors: [{ message, extensions: { code } }], data: null };
}

function applyDefault(shop, group) {
  const current = defaults.get(group);
  const source = sourceOf(shop, group);
  if (!current || source.mode !== "INHERIT" || source.appliedRevision === current.revision) return;
  const state = stateOf(shop);
  state.values.set(group, shopValueOf(group, current.value));
  state.sources.set(group, { ...source, appliedRevision: current.revision, failedAt: null });
}

const isPending = (shop, group) => {
  const current = defaults.get(group);
  const source = sourceOf(shop, group);
  return current && source.mode === "INHERIT" && source.appliedRevision !== current.revision;
};

export function startCsGroupDrain(shops) {
  shopIndex = new Map(shops.map((shop, index) => [shop, index]));
  setInterval(() => {
    for (const group of Object.keys(GROUPS)) {
      shops.filter((shop) => isPending(shop, group)).slice(0, DRAIN_BATCH).forEach((shop) => applyDefault(shop, group));
    }
  }, DRAIN_INTERVAL_MS).unref();
}

/** The fields of the defaults document that belong to these groups. */
export function csGroupDefaultsFields() {
  return Object.fromEntries(
    Object.entries(GROUPS).map(([group, spec]) => {
      const current = defaults.get(group);
      return [
        spec.field,
        current
          ? {
              __typename: spec.typename,
              revision: current.revision,
              updatedAt: current.updatedAt,
              value: spec.valueTypename
                ? { __typename: spec.valueTypename, ...structuredClone(current.value) }
                : current.value,
            }
          : null,
      ];
    }),
  );
}

/** The shop's setting sources for these groups, for the shop document. */
export function csGroupSourceViews(shop) {
  const state = stateOf(shop);
  return [...state.sources].map(([group, source]) => ({
    __typename: "ShopSettingSourceView",
    group,
    mode: source.mode,
    addition: null,
    appliedRevision: source.appliedRevision,
    failedAt: source.failedAt ?? null,
    failureCode: null,
    failureMessage: null,
  }));
}

/** The shop's own values, as the fields of its Customer Service settings. */
export function csGroupShopFields(shop) {
  const state = stateOf(shop);
  return Object.assign(
    {},
    ...Object.entries(GROUPS).map(([group, spec]) => spec.toShopFields(state.values.get(group))),
  );
}

/**
 * Answer a setting operation that names one of these groups; null for any other, so the caller
 * goes on with its own groups. `shopDocument` renders a shop for the setSource answer.
 */
export function handleCsGroupOperation(operationName, variables, shops, shopDocument) {
  const group = variables.input?.group ?? variables.group;
  const spec = GROUPS[group];
  if (!spec) return null;
  const answer = (name) => ({ data: { [name]: { __typename: "ShopSettingDefaults", ...csGroupDefaultsFields() } } });
  const setInherit = (shop, current) =>
    stateOf(shop).sources.set(group, { mode: "INHERIT", addition: null, appliedRevision: current.revision, failedAt: null });

  switch (operationName) {
    case "SetShopSettingDefault": {
      const value = spec.normalize(variables.input[spec.inputKey]);
      if (!value) return refuse("SHOP_SETTING_VALUE_INVALID", "Invalid value");
      const revision = (revisions.get(group) ?? 0) + 1;
      revisions.set(group, revision);
      defaults.set(group, { revision, updatedAt: new Date().toISOString(), value });
      shops
        .filter((shop) => sourceOf(shop, group).mode === "INHERIT")
        .slice(0, SYNC_BATCH)
        .forEach((shop) => applyDefault(shop, group));
      return answer("setShopSettingDefault");
    }
    case "ClearShopSettingDefault": {
      defaults.delete(group);
      for (const shop of shops) stateOf(shop).sources.set(group, { mode: "OWN", addition: null, appliedRevision: 0 });
      return answer("clearShopSettingDefault");
    }
    case "AdoptShopSettingDefault": {
      if (defaults.has(group)) return refuse("SHOP_SETTING_DEFAULT_EXISTS", "A default already exists");
      const shop = shops.find((candidate) => candidate.id === variables.shopId);
      const value = shop && stateOf(shop).values.get(group);
      if (!shop || spec.isEmpty(value)) return refuse("SHOP_SETTING_VALUE_INVALID", "Nothing to adopt");
      const revision = (revisions.get(group) ?? 0) + 1;
      revisions.set(group, revision);
      const current = { revision, updatedAt: new Date().toISOString(), value: structuredClone(value) };
      defaults.set(group, current);
      for (const candidate of shops) {
        if (sameValue(stateOf(candidate).values.get(group), value)) setInherit(candidate, current);
      }
      return answer("adoptShopSettingDefault");
    }
    case "AlignShopSettingSources": {
      const current = defaults.get(group);
      if (!current) return refuse("SHOP_SETTING_DEFAULT_REQUIRED", "No default to align to");
      for (const shop of shops) {
        if (sourceOf(shop, group).mode === "OWN" && sameValue(stateOf(shop).values.get(group), shopValueOf(group, current.value))) {
          setInherit(shop, current);
        }
      }
      return answer("alignShopSettingSources");
    }
    case "FollowShopSettingDefault": {
      const current = defaults.get(group);
      if (!current) return refuse("SHOP_SETTING_DEFAULT_REQUIRED", "No default to follow");
      const named = variables.shopIds ?? shops.map((shop) => shop.id);
      const chosen = named.map((id) => shops.find((shop) => shop.id === id));
      if (chosen.some((shop) => !shop)) return refuse("SHOP_SETTING_SHOP_NOT_FOUND", "Unknown shop");
      // Pending until written: the first shops now, the rest by the drain timer.
      chosen.forEach((shop, position) => {
        stateOf(shop).sources.set(group, { mode: "INHERIT", addition: null, appliedRevision: current.revision - 1, failedAt: null });
        if (position < SYNC_BATCH) applyDefault(shop, group);
      });
      return answer("followShopSettingDefault");
    }
    case "SetShopSettingSource": {
      const shop = shops.find((candidate) => candidate.id === variables.shopId);
      if (!shop) return refuse("SHOP_SETTING_VALUE_INVALID", "Unknown shop");
      if (variables.mode === "APPEND") return refuse("SHOP_SETTING_APPEND_NOT_SUPPORTED", "Cannot append");
      const current = defaults.get(group);
      if (variables.mode === "INHERIT") {
        if (!current) return refuse("SHOP_SETTING_DEFAULT_REQUIRED", "No default to follow");
        stateOf(shop).sources.set(group, { mode: "INHERIT", addition: null, appliedRevision: current.revision - 1, failedAt: null });
        applyDefault(shop, group);
      } else {
        stateOf(shop).sources.set(group, { mode: "OWN", addition: null, appliedRevision: current?.revision ?? 0 });
      }
      return { data: { setShopSettingSource: shopDocument(shop) } };
    }
    default:
      return null;
  }
}

/**
 * Apply the Customer Service part of a shop update to the groups' values. As on the backend, an edit
 * that changes the value of a group the shop follows takes the shop out of that group (it becomes OWN);
 * an edit that leaves the value as it is does not. Returns the group names it changed.
 */
export function applyCsShopServices(shop, cs) {
  const state = stateOf(shop);
  const changed = [];
  for (const [group, read] of Object.entries(FROM_SHOP_INPUT)) {
    const current = state.values.get(group);
    const next = read(cs, current);
    if (next === undefined || sameValue(next, current)) continue;
    state.values.set(group, next);
    const source = sourceOf(shop, group);
    if (source.mode !== "OWN") state.sources.set(group, { mode: "OWN", addition: null, appliedRevision: 0 });
    changed.push(group);
  }
  return changed;
}
