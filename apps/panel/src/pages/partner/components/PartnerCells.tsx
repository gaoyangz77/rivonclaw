import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { PencilIcon } from "../../../components/icons.js";
import {
  TkBadge,
  TkButton,
  TkIconButton,
  TkText,
} from "../../../components/design-system/index.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";
import {
  currentPrice,
  customerLabel,
  customerSubline,
  formatPartnerMoney,
  planEnd,
  planLabel,
  type PlanEnd,
} from "../partner-utils.js";

/** A customer's name (the agent's own name for them, else the account's) with its edit button. */
export function CustomerName({
  row,
  onEditAlias,
}: {
  row: GQL.AgentCustomerRow;
  onEditAlias: () => void;
}) {
  const { t } = useTranslation();
  return (
    <span className="partner-name">
      <TkText strong>{customerLabel(row)}</TkText>
      {row.alias ? (
        <TkIconButton
          label={t("partner.customers.editAlias")}
          variant="ghost"
          size="sm"
          onClick={onEditAlias}
        >
          <PencilIcon aria-hidden="true" />
        </TkIconButton>
      ) : (
        <TkButton variant="ghost" size="sm" onClick={onEditAlias}>
          {t("partner.customers.addAlias")}
        </TkButton>
      )}
    </span>
  );
}

/** The customer column: the name, then the account name and masked contact. */
export function CustomerCell({
  row,
  onEditAlias,
}: {
  row: GQL.AgentCustomerRow;
  onEditAlias: () => void;
}) {
  return (
    <div className="partner-stacked">
      <CustomerName row={row} onEditAlias={onEditAlias} />
      <TkText tone="muted" size="supporting">
        {customerSubline(row)}
      </TkText>
    </div>
  );
}

export function ShopsCell({ shopNames }: { shopNames: readonly string[] }) {
  const { t } = useTranslation();
  if (shopNames.length === 0) return <TkText tone="muted">{t("partner.customers.noShops")}</TkText>;
  return (
    <div className="partner-shops">
      {shopNames.map((name) => (
        <span key={name}>{name}</span>
      ))}
    </div>
  );
}

/** "L2 · Yearly" while a plan covers the account; Free otherwise (also after a plan has ended). */
export function PlanCell({ row }: { row: GQL.AgentCustomerRow }) {
  const { t } = useTranslation();
  if (!row.planActive || !row.planId) {
    return <TkText tone="secondary">{t("partner.plan.free")}</TkText>;
  }
  return <>{planLabel(t, row.planId, row.billingInterval)}</>;
}

/** What the customer pays now, with the list price under it when a coupon or the yearly rate lowered it. */
export function PriceValue({
  row,
  trailing = false,
}: {
  row: GQL.AgentCustomerRow;
  /** In a column of compared numbers the lines end at the trailing edge. */
  trailing?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const price = currentPrice(row);
  if (!price) return <TkText tone="muted">{"—"}</TkText>;
  return (
    <div className={trailing ? "partner-stacked partner-stacked-end" : "partner-stacked"}>
      <span>
        {t(`copilotPlan.perInterval.${price.interval}`, {
          price: formatPartnerMoney(price.paidMinor, price.currency, i18n.language),
        })}
      </span>
      {price.listMinor !== null ? (
        <TkText tone="muted" size="supporting">
          {t("partner.customers.listPrice", {
            amount: formatPartnerMoney(price.listMinor, price.currency, i18n.language),
          })}
        </TkText>
      ) : null}
    </div>
  );
}

/** The badge that says a plan ends soon or has ended; nothing for a plan with time left. */
export function PlanEndBadge({ end }: { end: PlanEnd }) {
  const { t } = useTranslation();
  if (end.kind === "ended") return <TkBadge tone="neutral">{t("partner.customers.ended")}</TkBadge>;
  if (end.kind === "soon") {
    return (
      <TkBadge tone="warning">{t("partner.customers.endsInDays", { count: end.days })}</TkBadge>
    );
  }
  return null;
}

/** The end date of the plan with its badge. `now` is read once by the caller, so every row agrees. */
export function EndValue({ row, now }: { row: GQL.AgentCustomerRow; now: number }) {
  const { i18n } = useTranslation();
  if (!row.currentPeriodEnd) return <TkText tone="muted">{"—"}</TkText>;
  return (
    <div className="partner-stacked">
      <span>{formatLocalizedDate(row.currentPeriodEnd, i18n.language)}</span>
      <PlanEndBadge end={planEnd(row, now)} />
    </div>
  );
}

/** Money per currency, one line each: CNY and USD are never added together. */
export function MoneyLines({ amounts }: { amounts: ReadonlyArray<GQL.AgentMoney> }) {
  const { i18n } = useTranslation();
  if (amounts.length === 0) return <TkText tone="muted">{"—"}</TkText>;
  return (
    <div className="partner-stacked partner-stacked-end">
      {amounts.map((amount) => (
        <span key={amount.currency}>
          {formatPartnerMoney(amount.amountMinor, amount.currency, i18n.language)}
        </span>
      ))}
    </div>
  );
}
