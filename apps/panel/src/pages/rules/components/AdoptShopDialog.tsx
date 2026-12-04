import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkField,
  TkFormStack,
  TkModal,
  TkPrivate,
} from "../../../components/design-system/index.js";
import type { SettingGroupDescriptor, ShopSettingRow } from "../rules-types.js";
import { filterRows } from "../rules-utils.js";

/** The most candidates listed at once; a seller with hundreds of shops narrows with the search. */
const ADOPT_LIST_LIMIT = 30;
const EXCERPT_LENGTH = 140;

interface AdoptShopDialogProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  rows: readonly ShopSettingRow<TValue>[];
  busy: boolean;
  errorKey: string | null;
  onAdopt: (shopId: string) => Promise<boolean>;
  onClose: () => void;
}

/** Pick the shop whose current value becomes the account setting. */
export function AdoptShopDialog<TValue>({
  descriptor,
  rows,
  busy,
  errorKey,
  onAdopt,
  onClose,
}: AdoptShopDialogProps<TValue>) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");

  const candidates = rows.filter((row) => !descriptor.isEmptyValue(row.value));
  const matches = filterRows(candidates, query);
  const shown = matches.slice(0, ADOPT_LIST_LIMIT);

  return (
    <TkModal isOpen onClose={onClose} title={t("shopSettings.adopt.title")} maxWidth={640}>
      <TkFormStack>
        <p className="rules-muted">{t("shopSettings.adopt.description")}</p>
        {errorKey && <TkAlert tone="danger">{t(errorKey)}</TkAlert>}
        {candidates.length === 0 ? (
          <p role="status">{t("shopSettings.adopt.noCandidates")}</p>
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
            <ul className="rules-adopt-list">
              {shown.map((row) => {
                const text = descriptor.describeValue(row.value);
                return (
                  <li key={row.id} className="rules-adopt-item">
                    <div className="rules-adopt-copy">
                      <TkPrivate className="tk-v1-table-record-name" sensitive={row.labelSensitive}>
                        {row.label}
                      </TkPrivate>
                      <span className="rules-muted">
                        {text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH)}…` : text}
                      </span>
                    </div>
                    <TkButton size="sm" disabled={busy} onClick={() => void onAdopt(row.id)}>
                      {t("shopSettings.adopt.use")}
                    </TkButton>
                  </li>
                );
              })}
            </ul>
            {matches.length > shown.length && (
              <p className="rules-muted">{t("shopSettings.adopt.more", { count: shown.length })}</p>
            )}
          </>
        )}
      </TkFormStack>
    </TkModal>
  );
}
