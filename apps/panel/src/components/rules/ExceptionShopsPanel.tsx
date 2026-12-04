import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkConfirmDialog,
  TkEmptyState,
  TkField,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkPrivate,
  TkTableFrame,
  TkText,
  TkToolbar,
} from "../design-system/index.js";
import type { SettingGroupDescriptor, ShopSettingRow } from "./rules-types.js";
import {
  EXCEPTION_PAGE_SIZE,
  exceptionRows,
  filterRows,
  isFailed,
  isPending,
  pageOf,
} from "./rules-utils.js";

interface ExceptionShopsPanelProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  rows: readonly ShopSettingRow<TValue>[];
  accountRevision: number;
  /** Shops that follow the account setting and so are not listed. */
  followingCount: number;
  busy: boolean;
  onChange: (shopId: string) => void;
  onAlign: () => Promise<boolean>;
  onClear: () => Promise<boolean>;
}

/**
 * The shops that do not simply follow the account setting: searchable, paged, one at a time,
 * and the two actions that act on all shops (align identical ones, remove the account setting).
 */
export function ExceptionShopsPanel<TValue>({
  descriptor,
  rows,
  accountRevision,
  followingCount,
  busy,
  onChange,
  onAlign,
  onClear,
}: ExceptionShopsPanelProps<TValue>) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [requestedPage, setRequestedPage] = useState(0);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const exceptions = exceptionRows(rows);
  const slice = pageOf(filterRows(exceptions, query), requestedPage, EXCEPTION_PAGE_SIZE);

  return (
    <TkPanel as="section" padding="none" clip data-tutorial-id="rules-exceptions">
      <TkPanelHeader
        title={t("shopSettings.exceptions.title", { count: exceptions.length })}
        description={t("shopSettings.exceptions.description", { count: followingCount })}
      />
      {exceptions.length === 0 ? (
        <TkPanelBody>
          <TkEmptyState title={t("shopSettings.exceptions.empty")} />
        </TkPanelBody>
      ) : (
        <>
          <TkPanelBody>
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
                    <th>{t("shopSettings.exceptions.shop")}</th>
                    <th>{t("shopSettings.exceptions.source")}</th>
                    <th>{t("shopSettings.exceptions.content")}</th>
                    <th className="text-right">{t("shopSettings.exceptions.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {slice.items.map((row) => (
                    <tr key={row.id}>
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
                        <TkBadge tone={row.mode === GQL.ShopSettingSourceMode.Append ? "info" : "neutral"}>
                          {t(`shopSettings.modes.${row.mode}`)}
                        </TkBadge>
                        {isFailed(row) ? (
                          <TkBadge tone="warning">{t("shopSettings.exceptions.failedBadge")}</TkBadge>
                        ) : isPending(row, accountRevision) ? (
                          <TkBadge tone="info">{t("shopSettings.exceptions.pendingBadge")}</TkBadge>
                        ) : null}
                      </td>
                      <td>
                        <span className="tk-v1-table-truncate tk-v1-table-truncate-wide" title={descriptor.describeValue(row.value)}>
                          {descriptor.describeValue(row.value)}
                        </span>
                      </td>
                      <td className="text-right">
                        <TkButton size="sm" disabled={busy} onClick={() => onChange(row.id)}>
                          {t("shopSettings.exceptions.change")}
                        </TkButton>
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
      <TkPanelFooter>
        <TkButton disabled={busy} onClick={() => void onAlign()}>
          {t("shopSettings.align.action")}
        </TkButton>
        <TkButton variant="danger" disabled={busy} onClick={() => setConfirmingClear(true)}>
          {t("shopSettings.clear.action")}
        </TkButton>
      </TkPanelFooter>
      <TkConfirmDialog
        isOpen={confirmingClear}
        title={t("shopSettings.clear.title")}
        message={t("shopSettings.clear.message")}
        confirmLabel={t("shopSettings.clear.confirm")}
        cancelLabel={t("shopSettings.account.cancel")}
        onCancel={() => setConfirmingClear(false)}
        onConfirm={() => {
          setConfirmingClear(false);
          void onClear();
        }}
      />
    </TkPanel>
  );
}
