import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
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

/** The most shops listed at once; a seller with hundreds narrows with the search. */
const PICKER_LIST_LIMIT = 30;
const EXCERPT_LENGTH = 140;

interface AddExceptionDialogProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  /** The shops that follow the account setting now. */
  rows: readonly ShopSettingRow<TValue>[];
  onPick: (shopId: string) => void;
  onClose: () => void;
}

/**
 * Pick a shop that follows the account setting to give it a setting of its own. Choosing one
 * opens the shop's source dialog on "use its own"; closing this leaves every shop following.
 */
export function AddExceptionDialog<TValue>({ descriptor, rows, onPick, onClose }: AddExceptionDialogProps<TValue>) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const matches = filterRows(rows, query);
  const shown = matches.slice(0, PICKER_LIST_LIMIT);

  return (
    <TkModal isOpen onClose={onClose} title={t("shopSettings.exceptions.addTitle")} maxWidth={640}>
      <TkFormStack>
        <TkText as="p" tone="muted">
          {t("shopSettings.exceptions.addDescription")}
        </TkText>
        {rows.length === 0 ? (
          <p role="status">{t("shopSettings.exceptions.addEmpty")}</p>
        ) : (
          <>
            <TkField
              type="search"
              label={t("shopSettings.exceptions.search")}
              hideLabel
              placeholder={t("shopSettings.exceptions.search")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {matches.length === 0 && <p role="status">{t("shopSettings.exceptions.noMatch")}</p>}
            <TkItemList>
              {shown.map((row) => {
                const text = descriptor.describeValue(row.value, t);
                return (
                  <TkItemListRow
                    key={row.id}
                    title={<TkPrivate sensitive={row.labelSensitive}>{row.label}</TkPrivate>}
                    description={text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH)}…` : text}
                    action={
                      <TkButton size="sm" onClick={() => onPick(row.id)}>
                        {t("shopSettings.exceptions.change")}
                      </TkButton>
                    }
                  />
                );
              })}
            </TkItemList>
            {matches.length > shown.length && (
              <TkText as="p" tone="muted">
                {t("shopSettings.exceptions.addMore", { count: shown.length })}
              </TkText>
            )}
          </>
        )}
      </TkFormStack>
    </TkModal>
  );
}
