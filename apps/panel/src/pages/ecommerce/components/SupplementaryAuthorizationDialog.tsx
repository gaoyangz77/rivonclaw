import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkFormStack,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkPrivate,
  TkText,
} from "../../../components/design-system/index.js";
import { shopDisplayLabel } from "../../../lib/shop-display.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import {
  pendingSupplementaryAuthorizations,
  pendingSupplementaryFeatures,
  supplementaryButtonLabel,
  supplementaryFeatureLabel,
} from "../shop-supplementary-authorization.js";

interface SupplementaryAuthorizationDialogProps {
  /** The shops just connected; their nodes are read from the store while rendering. */
  shopIds: readonly string[];
  /** Hidden while an authorization link is being made or waited for. */
  hidden: boolean;
  onClose: () => void;
  onAuthorize: (shopId: string) => void;
}

/**
 * "One more step" after connecting shops whose market needs an extra TikTok authorization
 * (ADR-176). It lists only the connected shops that still lack it, so it empties and closes by
 * itself as each one is authorized. Each shop is confirmed separately in TikTok, hence a button
 * per shop.
 */
export const SupplementaryAuthorizationDialog = observer(function SupplementaryAuthorizationDialog({
  shopIds,
  hidden,
  onClose,
  onAuthorize,
}: SupplementaryAuthorizationDialogProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const shops = shopIds
    .map((id) => entityStore.shops.find((shop) => shop.id === id))
    .filter((shop) => shop !== undefined)
    .filter((shop) => pendingSupplementaryAuthorizations(shop).length > 0);
  if (shops.length === 0) return null;

  const feature = supplementaryFeatureLabel(t, pendingSupplementaryFeatures(shops));
  const single = shops.length === 1 ? shops[0] : null;

  return (
    <TkModal
      isOpen={!hidden}
      onClose={onClose}
      title={t("ecommerce.supplementaryAuth.dialog.title", { feature })}
      hideHeader
      padding="none"
      size="md"
      data-tutorial-id="shops-supplementary-auth-dialog"
    >
      <TkModalHeader title={t("ecommerce.supplementaryAuth.dialog.title", { feature })} />
      <TkModalBody>
        <TkFormStack gap="md">
          {single && (
            <TkText as="p">
              <TkPrivate sensitive={shopDisplayLabel(single).sensitive}>
                {shopDisplayLabel(single).text}
              </TkPrivate>
            </TkText>
          )}
          <TkText as="p">
            {single
              ? t("ecommerce.supplementaryAuth.dialog.connectedOne")
              : t("ecommerce.supplementaryAuth.dialog.connectedMany", { number: shops.length })}
          </TkText>
          <TkText as="p">
            {t(
              single
                ? "ecommerce.supplementaryAuth.dialog.needOne"
                : "ecommerce.supplementaryAuth.dialog.needMany",
              { feature },
            )}
          </TkText>
          {!single &&
            shops.map((shop) => {
              const label = shopDisplayLabel(shop);
              const entry = pendingSupplementaryAuthorizations(shop)[0]!;
              return (
                <TkFormStack key={shop.id} gap="sm">
                  <TkText>
                    <TkPrivate sensitive={label.sensitive}>{label.text}</TkPrivate>
                  </TkText>
                  <div>
                    <TkButton size="sm" variant="primary" onClick={() => onAuthorize(shop.id)}>
                      {supplementaryButtonLabel(t, entry)}
                    </TkButton>
                  </div>
                </TkFormStack>
              );
            })}
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton variant="secondary" onClick={onClose}>
            {t("ecommerce.supplementaryAuth.dialog.later")}
          </TkButton>
        }
        primary={
          single ? (
            <TkButton variant="primary" onClick={() => onAuthorize(single.id)}>
              {supplementaryButtonLabel(t, pendingSupplementaryAuthorizations(single)[0]!)}
            </TkButton>
          ) : undefined
        }
      />
    </TkModal>
  );
});
