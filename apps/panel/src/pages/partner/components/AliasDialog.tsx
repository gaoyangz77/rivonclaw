import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkField,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
} from "../../../components/design-system/index.js";
import { useSetCustomerAlias } from "../hooks/useSetCustomerAlias.js";
import { ALIAS_MAX_LENGTH } from "../partner-utils.js";

const FORM_ID = "partner-alias-form";

/**
 * The agent's own name for one customer, a small form dialog. Mounted per customer (keyed by the
 * caller), so the field starts from the name the customer has now. `initialAlias` is the plain
 * text read when it opened; the saved name is read again from the backend afterwards.
 */
export function AliasDialog({
  customerUserId,
  initialAlias,
  onClose,
}: {
  customerUserId: string;
  initialAlias: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { setAlias, saving } = useSetCustomerAlias();
  const [draft, setDraft] = useState(initialAlias);
  const unchanged = draft.trim() === initialAlias.trim();

  async function save() {
    if (await setAlias(customerUserId, draft)) onClose();
  }

  return (
    <TkModal
      isOpen
      onClose={onClose}
      title={t("partner.alias.title")}
      size="sm"
      padding="none"
      hideHeader
      closeLabel={t("common.close")}
    >
      <TkModalHeader title={t("partner.alias.title")} />
      <TkModalBody>
        <form
          id={FORM_ID}
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <TkField
            label={t("partner.alias.field")}
            width="md"
            autoFocus
            maxLength={ALIAS_MAX_LENGTH}
            value={draft}
            hint={t("partner.alias.hint")}
            onChange={(event) => setDraft(event.target.value)}
          />
        </form>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </TkButton>
        }
        primary={
          <TkButton variant="primary" type="submit" form={FORM_ID} disabled={saving || unchanged} loading={saving}>
            {t("common.save")}
          </TkButton>
        }
      />
    </TkModal>
  );
}
