import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkButton,
  TkCheckbox,
  TkCluster,
  TkConfirmDialog,
  TkEmptyState,
  TkField,
  TkFormStack,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkPrivate,
  TkSelectionBar,
  TkTableFrame,
  TkText,
  TkToolbar,
} from "../design-system/index.js";
import { AddExceptionDialog } from "./AddExceptionDialog.js";
import type { SettingGroupDescriptor, ShopSettingRow } from "./rules-types.js";
import {
  EXCEPTION_PAGE_SIZE,
  exceptionRows,
  filterRows,
  isFailed,
  isPending,
  pageOf,
  sameAsAccountRows,
} from "./rules-utils.js";

interface ExceptionShopsPanelProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  rows: readonly ShopSettingRow<TValue>[];
  accountRevision: number;
  /** The account setting's value, to tell which own settings are the same as it. */
  accountValue: TValue;
  /** Shops that follow the account setting and so are not listed. */
  followingCount: number;
  busy: boolean;
  onChange: (shopId: string) => void;
  /**
   * Give shops that follow the account setting a setting of their own: the dialog of the one shop
   * for one, the bulk dialog for several.
   */
  onAddException: (shopIds: readonly string[]) => void;
  /** Write the same own value into the named exception shops (the bulk dialog). */
  onBulkEdit: (shopIds: readonly string[]) => void;
  onAlign: () => Promise<boolean>;
  /** Make the named shops follow the account setting; resolves true when it went through. */
  onFollow: (shopIds: readonly string[]) => Promise<boolean>;
}

/**
 * The shops that do not simply follow the account setting: searchable, paged, changed one at a
 * time or selected and made to follow together. A shop whose own setting equals the account
 * setting is marked, and the seller may make it (or all of them) follow; nothing merges by itself.
 * The account setting itself is never removed. The selection is held as shop ids and read
 * against the current rows, so a shop that stopped being an exception drops out of it.
 */
export function ExceptionShopsPanel<TValue>({
  descriptor,
  rows,
  accountRevision,
  accountValue,
  followingCount,
  busy,
  onChange,
  onAddException,
  onBulkEdit,
  onAlign,
  onFollow,
}: ExceptionShopsPanelProps<TValue>) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [requestedPage, setRequestedPage] = useState(0);
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
  const [confirmingFollow, setConfirmingFollow] = useState(false);
  const [addingException, setAddingException] = useState(false);
  const stem = `shopSettings.groups.${descriptor.id}`;

  const exceptions = exceptionRows(rows);
  const followers = rows.filter((row) => row.mode === GQL.ShopSettingSourceMode.Inherit);
  // Shops that keep their own setting although it equals the account setting. Shown, never merged.
  const sameIds = new Set(sameAsAccountRows(exceptions, accountValue, descriptor.equal).map((row) => row.id));
  const slice = pageOf(filterRows(exceptions, query), requestedPage, EXCEPTION_PAGE_SIZE);
  const selected = exceptions.filter((row) => selectedIds.includes(row.id));
  const shownSelected = slice.items.filter((row) => selectedIds.includes(row.id));

  function toggleShops(ids: readonly string[], on: boolean) {
    setSelectedIds((current) => [
      ...current.filter((id) => !ids.includes(id)),
      ...(on ? ids : []),
    ]);
  }

  return (
    <TkPanel as="section" padding="none" clip data-tutorial-id="rules-exceptions">
      <TkPanelHeader
        title={t("shopSettings.exceptions.title", { count: exceptions.length })}
        description={t("shopSettings.exceptions.description", { count: followingCount })}
        actions={
          followingCount > 0 && (
            <TkButton size="sm" disabled={busy} onClick={() => setAddingException(true)}>
              {t("shopSettings.exceptions.add")}
            </TkButton>
          )
        }
      />
      {exceptions.length === 0 ? (
        <TkPanelBody>
          <TkEmptyState title={t("shopSettings.exceptions.empty")} />
        </TkPanelBody>
      ) : (
        <>
          <TkPanelBody>
            <TkFormStack gap="sm">
              <TkToolbar variant="open">
                <TkField
                  type="search"
                  label={t("shopSettings.exceptions.search")}
                  hideLabel
                  placeholder={t("shopSettings.exceptions.search")}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setRequestedPage(0);
                  }}
                />
              </TkToolbar>
              {selected.length > 0 && (
                <TkSelectionBar
                  label={t("shopSettings.bulk.label")}
                  summary={t("shopSettings.bulk.selected", { count: selected.length })}
                  actions={
                    <>
                      {selected.length < exceptions.length && (
                        <TkButton
                          size="sm"
                          disabled={busy}
                          onClick={() => setSelectedIds(exceptions.map((row) => row.id))}
                        >
                          {t("shopSettings.bulk.selectAll", { count: exceptions.length })}
                        </TkButton>
                      )}
                      {descriptor.toShopServicesInput && (
                        <TkButton
                          size="sm"
                          variant="primary"
                          disabled={busy}
                          onClick={() => {
                            // The dialog now holds the chosen shops; the list starts clean when it closes.
                            setSelectedIds([]);
                            onBulkEdit(selected.map((row) => row.id));
                          }}
                        >
                          {t("shopSettings.bulk.edit")}
                        </TkButton>
                      )}
                      <TkButton
                        size="sm"
                        variant="danger"
                        disabled={busy}
                        onClick={() => setConfirmingFollow(true)}
                      >
                        {t("shopSettings.bulk.follow")}
                      </TkButton>
                      <TkButton size="sm" variant="ghost" disabled={busy} onClick={() => setSelectedIds([])}>
                        {t("shopSettings.bulk.clear")}
                      </TkButton>
                    </>
                  }
                />
              )}
            </TkFormStack>
          </TkPanelBody>
          {slice.total === 0 ? (
            <TkPanelBody>
              <TkText as="p" tone="muted" role="status">
                {t("shopSettings.exceptions.noMatch")}
              </TkText>
            </TkPanelBody>
          ) : (
            <TkTableFrame variant="embedded">
              <table>
                <thead>
                  <tr>
                    <th className="tk-v1-table-cell-shrink">
                      <TkCheckbox
                        label={t("shopSettings.bulk.selectPage")}
                        hideLabel
                        checked={shownSelected.length === slice.items.length}
                        indeterminate={shownSelected.length > 0}
                        disabled={busy}
                        onChange={(on) =>
                          toggleShops(
                            slice.items.map((row) => row.id),
                            on,
                          )
                        }
                      />
                    </th>
                    <th>{t("shopSettings.exceptions.shop")}</th>
                    <th>{t("shopSettings.exceptions.source")}</th>
                    <th>{t("shopSettings.exceptions.content")}</th>
                    <th className="tk-v1-table-cell-end">{t("shopSettings.exceptions.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {slice.items.map((row) => (
                    <tr key={row.id}>
                      <td className="tk-v1-table-cell-shrink">
                        <TkCheckbox
                          label={t("shopSettings.bulk.selectShop", { shop: row.label })}
                          hideLabel
                          checked={selectedIds.includes(row.id)}
                          disabled={busy}
                          onChange={(on) => toggleShops([row.id], on)}
                        />
                      </td>
                      <td>
                        <TkPrivate className="tk-v1-table-record-name" sensitive={row.labelSensitive}>
                          {row.label}
                        </TkPrivate>
                        {row.market && (
                          <TkText as="div" tone="muted">
                            {row.market}
                          </TkText>
                        )}
                      </td>
                      <td>
                        <TkCluster>
                          <TkBadge tone={row.mode === GQL.ShopSettingSourceMode.Append ? "info" : "neutral"}>
                            {t(`shopSettings.modes.${row.mode}`)}
                          </TkBadge>
                          {sameIds.has(row.id) && (
                            <TkBadge tone="neutral" title={t("shopSettings.exceptions.sameHint")}>
                              {t("shopSettings.exceptions.sameBadge")}
                            </TkBadge>
                          )}
                          {isFailed(row) ? (
                            <TkBadge tone="warning">{t("shopSettings.exceptions.failedBadge")}</TkBadge>
                          ) : isPending(row, accountRevision) ? (
                            <TkBadge tone="info">{t("shopSettings.exceptions.pendingBadge")}</TkBadge>
                          ) : null}
                        </TkCluster>
                      </td>
                      <td>
                        <span className="tk-v1-table-truncate tk-v1-table-truncate-wide" title={descriptor.describeValue(row.value, t)}>
                          {descriptor.describeValue(row.value, t)}
                        </span>
                      </td>
                      <td className="tk-v1-table-cell-end">
                        <TkCluster justify="end">
                          {sameIds.has(row.id) && (
                            <TkButton
                              size="sm"
                              disabled={busy}
                              title={t("shopSettings.exceptions.sameHint")}
                              onClick={() => void onFollow([row.id])}
                            >
                              {t("shopSettings.exceptions.followOne")}
                            </TkButton>
                          )}
                          <TkButton size="sm" disabled={busy} onClick={() => onChange(row.id)}>
                            {t("shopSettings.exceptions.change")}
                          </TkButton>
                        </TkCluster>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TkTableFrame>
          )}
          {slice.total > 0 && (
            <TkPanelFooter>
              <TkText tone="muted">
                {t("shopSettings.exceptions.summary", {
                  from: slice.from,
                  to: slice.to,
                  total: slice.total,
                })}
              </TkText>
              <TkCluster>
                <TkButton size="sm" disabled={slice.page === 0} onClick={() => setRequestedPage(slice.page - 1)}>
                  {t("shopSettings.exceptions.previous")}
                </TkButton>
                <TkButton
                  size="sm"
                  disabled={slice.page >= slice.pageCount - 1}
                  onClick={() => setRequestedPage(slice.page + 1)}
                >
                  {t("shopSettings.exceptions.next")}
                </TkButton>
              </TkCluster>
            </TkPanelFooter>
          )}
        </>
      )}
      {sameIds.size > 0 && (
        <TkPanelFooter>
          <TkText tone="muted">{t("shopSettings.exceptions.sameSummary", { count: sameIds.size })}</TkText>
          <TkButton size="sm" disabled={busy} onClick={() => void onAlign()}>
            {t("shopSettings.exceptions.followAllSame")}
          </TkButton>
        </TkPanelFooter>
      )}
      {addingException && (
        <AddExceptionDialog
          descriptor={descriptor}
          rows={followers}
          onClose={() => setAddingException(false)}
          onPick={(shopIds) => {
            setAddingException(false);
            onAddException(shopIds);
          }}
        />
      )}
      <TkConfirmDialog
        isOpen={confirmingFollow}
        title={t("shopSettings.bulk.confirmTitle")}
        message={t("shopSettings.bulk.confirmMessage", {
          count: selected.length,
          group: t(`${stem}.title`),
        })}
        confirmLabel={t("shopSettings.bulk.confirm", { count: selected.length })}
        cancelLabel={t("shopSettings.account.cancel")}
        onCancel={() => setConfirmingFollow(false)}
        onConfirm={() => {
          setConfirmingFollow(false);
          void onFollow(selected.map((row) => row.id)).then((followed) => {
            if (followed) setSelectedIds([]);
          });
        }}
      />
    </TkPanel>
  );
}
