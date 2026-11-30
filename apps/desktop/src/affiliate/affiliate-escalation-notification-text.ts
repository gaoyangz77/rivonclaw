/**
 * The text Desktop sends to a Business Developer's staff route when an Affiliate Agent escalates.
 *
 * Pure so the exact output can be pinned by a parity golden
 * (`__goldens__/affiliate-goldens.test.ts`, `escalation-notification.*`) that the Backend notifier
 * (`AffiliateEscalationNotice.ts`) must reproduce byte for byte.
 */

export interface AffiliateEscalationNotificationText {
  id: string;
  creatorRelationshipId: string;
  reason: string;
  question: string;
  context?: string | null;
  creatorName?: string | null;
  creatorUsername?: string | null;
  businessDeveloperName?: string | null;
  sourceAgendaItemsSnapshotJson: string;
}

function snapshotSummary(value: string): { shops: string; latest: string } {
  try {
    const snapshot = JSON.parse(value) as {
      involvedShopInstructions?: Array<{ shopName?: string; shopId?: string }>;
      agendaItems?: Array<{ key?: string; requiredAction?: string; updatedAt?: string }>;
    };
    const shops = (snapshot.involvedShopInstructions ?? [])
      .map((shop) => shop.shopName || shop.shopId)
      .filter(Boolean)
      .join(", ");
    const latest = [...(snapshot.agendaItems ?? [])].sort((left, right) =>
      String(right.updatedAt ?? "").localeCompare(String(left.updatedAt ?? "")),
    )[0];
    return {
      shops: shops || "(unavailable)",
      latest: latest?.requiredAction || latest?.key || "(unavailable)",
    };
  } catch {
    return { shops: "(unavailable)", latest: "(unavailable)" };
  }
}

export function affiliateEscalationNotificationIdempotencyKey(escalationId: string): string {
  return `affiliate-escalation:${escalationId}`;
}

export function buildAffiliateEscalationNotificationMessage(escalation: AffiliateEscalationNotificationText): string {
  const summary = snapshotSummary(escalation.sourceAgendaItemsSnapshotJson);
  return [
    "Affiliate Agent escalation",
    `Escalation ID: ${escalation.id}`,
    `Creator: ${escalation.creatorName || escalation.creatorUsername || escalation.creatorRelationshipId}`,
    `Business developer: ${escalation.businessDeveloperName || "(unassigned)"}`,
    `Shops: ${summary.shops}`,
    `Reason: ${escalation.reason}`,
    `Agent question: ${escalation.question}`,
    ...(escalation.context ? [`Context: ${escalation.context}`] : []),
    `Latest agenda: ${summary.latest}`,
    "Open Affiliate Workbench > Pending to inspect the frozen agenda.",
    "Reply with a final decision and instructions, quoting the Escalation ID.",
  ].join("\n");
}
