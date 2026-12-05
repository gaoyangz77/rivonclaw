import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkCheckbox,
  TkEmptyState,
  TkField,
  TkFormStack,
  TkItemList,
  TkItemListRow,
  TkModal,
  TkModalBody,
  TkModalFooter,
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
  /** The shops the seller chose, in the order of the list. */
  onPick: (shopIds: readonly string[]) => void;
  onClose: () => void;
}

/**
 * Pick the shops that follow the account setting to give them a setting of their own. The caller
 * opens that one shop's dialog for one shop and the bulk dialog for several; closing this leaves
 * every shop following. The choice is held as shop ids and read against the current rows.
 */
export function AddExceptionDialog<TValue>({ descriptor, rows, onPick, onClose }: AddExceptionDialogProps<TValue>) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
  const matches = filterRows(rows, query);
  const shown = matches.slice(0, PICKER_LIST_LIMIT);
  // Only shops still following count, whatever the list did since they were ticked.
  const chosen = rows.filter((row) => selectedIds.includes(row.id)).map((row) => row.id);

  function toggle(shopId: string, on: boolean) {
    setSelectedIds((current) => [...current.filter((id) => id !== shopId), ...(on ? [shopId] : [])]);
  }

  return (
    <TkModal isOpen onClose={onClose} title={t("shopSettings.exceptions.addTitle")} size="lg" padding="none">
      <TkModalBody>
        <TkFormStack>
          <TkText as="p" tone="muted">
            {t("shopSettings.exceptions.addDescription")}
          </TkText>
          {rows.length === 0 ? (
            <TkEmptyState title={t("shopSettings.exceptions.addEmpty")} />
          ) : (
            <>
              <TkField
                type="search"
                width="lg"
                label={t("shopSettings.exceptions.search")}
                hideLabel
                placeholder={t("shopSettings.exceptions.search")}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {matches.length === 0 && <TkEmptyState title={t("shopSettings.exceptions.noMatch")} />}
              <TkItemList>
                {shown.map((row) => {
                  const text = descriptor.describeValue(row.value, t);
                  return (
                    <TkItemListRow
                      key={row.id}
                      title={<TkPrivate sensitive={row.labelSensitive}>{row.label}</TkPrivate>}
                      description={text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH)}…` : text}
                      action={
                        <TkCheckbox
                          label={t("shopSettings.bulk.selectShop", { shop: row.label })}
                          hideLabel
                          checked={selectedIds.includes(row.id)}
                          onChange={(on) => toggle(row.id, on)}
                        />
                      }
                    />
                  );
                })}
              </TkItemList>
              <TkText as="p" tone="muted" role="status">
                {t("shopSettings.bulk.selected", { count: chosen.length })}
              </TkText>
              {matches.length > shown.length && (
                <TkText as="p" tone="muted">
                  {t("shopSettings.exceptions.addMore", { count: shown.length })}
                </TkText>
              )}
            </>
          )}
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton onClick={onClose}>{t("shopSettings.account.cancel")}</TkButton>
        }
        primary={
          <TkButton variant="primary" disabled={chosen.length === 0} onClick={() => onPick(chosen)}>
            {t("shopSettings.exceptions.addConfirm", { count: chosen.length })}
          </TkButton>
        }
      />
    </TkModal>
  );
}
