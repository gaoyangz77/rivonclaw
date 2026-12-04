import { useState } from "react";
import { PlanRefusalAlert } from "../billing/PlanNotices.js";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkField,
  TkFormStack,
  TkItemList,
  TkItemListRow,
  TkModal,
  TkPrivate,
  TkText,
} from "../design-system/index.js";
import type { SettingGroupDescriptor, ShopSettingRow } from "./rules-types.js";
import { filterRows } from "./rules-utils.js";

/** The most candidates listed at once; a seller with hundreds of shops narrows with the search. */
const ADOPT_LIST_LIMIT = 30;
const EXCERPT_LENGTH = 140;

interface AdoptShopDialogProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  rows: readonly ShopSettingRow<TValue>[];
  busy: boolean;
  errorKey: string | null;
  /** The last operation the plan refused, shown as the plan notice. */
  planRefusal?: unknown;
  onAdopt: (shopId: string) => Promise<boolean>;
  onClose: () => void;
}

/** Pick the shop whose current value becomes the account setting. */
export function AdoptShopDialog<TValue>({
  descriptor,
  rows,
  busy,
  errorKey,
  planRefusal,
  onAdopt,
  onClose,
}: AdoptShopDialogProps<TValue>) {
  const { t } = useTranslation();
  const stem = `shopSettings.groups.${descriptor.id}`;
  const [query, setQuery] = useState("");

  const candidates = rows.filter((row) => !descriptor.isEmptyValue(row.value));
  const matches = filterRows(candidates, query);
  const shown = matches.slice(0, ADOPT_LIST_LIMIT);

  return (
    <TkModal isOpen onClose={onClose} title={t([`${stem}.adoptTitle`, "shopSettings.adopt.title"])} maxWidth={640}>
      <TkFormStack>
        <TkText as="p" tone="muted">
          {t([`${stem}.adoptDescription`, "shopSettings.adopt.description"])}
        </TkText>
        <PlanRefusalAlert error={planRefusal} />
        {errorKey && <TkAlert tone="danger">{t(errorKey)}</TkAlert>}
        {candidates.length === 0 ? (
          <p role="status">{t([`${stem}.adoptNone`, "shopSettings.adopt.noCandidates"])}</p>
        ) : (
          <>
            <TkField
              type="search"
              label={t("shopSettings.adopt.search")}
              hideLabel
              placeholder={t("shopSettings.adopt.search")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {matches.length === 0 && <p role="status">{t("shopSettings.adopt.noMatch")}</p>}
            <TkItemList>
              {shown.map((row) => {
                const text = descriptor.describeValue(row.value, t);
                return (
                  <TkItemListRow
                    key={row.id}
                    title={<TkPrivate sensitive={row.labelSensitive}>{row.label}</TkPrivate>}
                    description={text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH)}…` : text}
                    action={
                      <TkButton size="sm" disabled={busy} onClick={() => void onAdopt(row.id)}>
                        {t([`${stem}.adoptUse`, "shopSettings.adopt.use"])}
                      </TkButton>
                    }
                  />
                );
              })}
            </TkItemList>
            {matches.length > shown.length && (
              <TkText as="p" tone="muted">
                {t("shopSettings.adopt.more", { count: shown.length })}
              </TkText>
            )}
          </>
        )}
      </TkFormStack>
    </TkModal>
  );
}
