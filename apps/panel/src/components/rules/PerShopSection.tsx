import { useState, type ComponentType } from "react";
import type { TFunction } from "i18next";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkCluster,
  TkEmptyState,
  TkField,
  TkFormStack,
  TkModal,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkPrivate,
  TkTableFrame,
  TkText,
  TkToolbar,
  type TkModalSize,
} from "../design-system/index.js";
import { shopDisplayLabel, shopSelectSearchTerms } from "../../lib/shop-display.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import type { Shop } from "./rules-types.js";
import { EXCEPTION_PAGE_SIZE, pageOf } from "./rules-utils.js";

/**
 * What the editor of a per-shop entry receives. It holds the shop's id only and reads the shop itself.
 * The editor renders the dialog's content: a `TkModalBody`, and a `TkModalFooter` when it has actions.
 */
export interface PerShopEditorProps {
  shopId: string;
  onClose: () => void;
}

interface PerShopSectionProps {
  /** Stem of the entry's translations: `shopSettings.perShop.<id>.*`. */
  id: string;
  /** What the shop's table row says the setting is now. Called during render for the shops of one page. */
  describeCurrent: (shop: Shop, t: TFunction) => string;
  Editor: ComponentType<PerShopEditorProps>;
  /** Width step of the dialog that holds the editor (README 6.19). */
  dialogSize?: TkModalSize;
}

/**
 * A setting that exists only per shop (no account setting, no exception list): what it is for, why
 * it is per shop, and every shop with its current value, searchable and paged like the exception
 * list, each opening a dialog with the entry's editor. The dialog is tied to a shop id, so a shop
 * that disappears closes it.
 */
export const PerShopSection = observer(function PerShopSection({
  id,
  describeCurrent,
  Editor,
  dialogSize = "lg",
}: PerShopSectionProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const [query, setQuery] = useState("");
  const [requestedPage, setRequestedPage] = useState(0);
  const [changingShopId, setChangingShopId] = useState<string | null>(null);
  const stem = `shopSettings.perShop.${id}`;

  const needle = query.trim().toLowerCase();
  const matches = entityStore.shops.filter(
    (shop) =>
      !needle ||
      shopSelectSearchTerms(shop, shop.id)
        .join("\n")
        .toLowerCase()
        .includes(needle),
  );
  const slice = pageOf(matches, requestedPage, EXCEPTION_PAGE_SIZE);
  const changingShop = changingShopId
    ? entityStore.shops.find((shop) => shop.id === changingShopId)
    : undefined;
  const changingLabel = shopDisplayLabel(changingShop, changingShop?.id);

  return (
    <TkFormStack>
      <TkPanel as="section" padding="none" clip>
        <TkPanelHeader title={t(`${stem}.title`)} description={t(`${stem}.description`)} />
        <TkPanelBody>
          <TkAlert tone="info">{t(`${stem}.note`)}</TkAlert>
        </TkPanelBody>
        {entityStore.shops.length === 0 ? (
          <TkPanelBody>
            <TkEmptyState title={t("shopSettings.perShop.noShops")} />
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
                      <th className="tk-v1-table-cell-shrink">{t("shopSettings.perShop.market")}</th>
                      <th>{t("shopSettings.perShop.current")}</th>
                      <th className="tk-v1-table-cell-end">{t("shopSettings.exceptions.actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slice.items.map((shop) => {
                      const label = shopDisplayLabel(shop, shop.id);
                      return (
                        <tr key={shop.id}>
                          <td>
                            <TkPrivate className="tk-v1-table-record-name" sensitive={label.sensitive}>
                              {label.text}
                            </TkPrivate>
                          </td>
                          <td className="tk-v1-table-cell-shrink">{shop.region ?? ""}</td>
                          <td>{describeCurrent(shop, t)}</td>
                          <td className="tk-v1-table-cell-end">
                            <TkButton size="sm" onClick={() => setChangingShopId(shop.id)}>
                              {t("shopSettings.exceptions.change")}
                            </TkButton>
                          </td>
                        </tr>
                      );
                    })}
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
      </TkPanel>
      {changingShop && (
        <TkModal
          isOpen
          onClose={() => setChangingShopId(null)}
          title={`${changingLabel.text} · ${t(`${stem}.title`)}`}
          titleSensitive={changingLabel.sensitive}
          size={dialogSize}
          padding="none"
        >
          <Editor key={changingShop.id} shopId={changingShop.id} onClose={() => setChangingShopId(null)} />
        </TkModal>
      )}
    </TkFormStack>
  );
});
