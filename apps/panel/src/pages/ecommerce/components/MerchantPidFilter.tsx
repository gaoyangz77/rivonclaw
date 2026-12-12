import { useState } from "react";
import { useLazyQuery } from "@apollo/client/react";
import { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import { PRODUCT_KNOWLEDGE_BY_MERCHANT_PID_QUERY } from "../../../api/product-knowledge-queries.js";
import {
  TkAlert,
  TkButton,
  TkCluster,
  TkField,
  TkFormStack,
  TkPanel,
  TkPanelBody,
  TkPopover,
  TkPrivate,
  TkText,
  TkHoverTip,
} from "../../../components/design-system/index.js";
import "./MerchantPidFilter.css";

export type MerchantPidSelection = Pick<
  GQL.ProductKnowledgeIdentity,
  "id" | "merchantPid" | "name" | "bindingCount"
>;

export function MerchantPidFilter({
  value,
  onChange,
  shopScoped,
}: {
  value: MerchantPidSelection | null;
  onChange: (value: MerchantPidSelection | null) => void;
  shopScoped: boolean;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [searched, setSearched] = useState(false);
  const [lookup, { data, loading, error }] = useLazyQuery<{
    productKnowledgeByMerchantPid: GQL.ProductKnowledgeIdentity | null;
  }>(PRODUCT_KNOWLEDGE_BY_MERCHANT_PID_QUERY, { fetchPolicy: "network-only" });
  const result = data?.productKnowledgeByMerchantPid;
  const selectable =
    result?.status === GQL.ProductKnowledgeStatus.Active && result.bindingCount > 0;

  return (
    <TkPopover
      label={t("ecommerce.affiliateWorkspace.workbench.merchantPidFilter")}
      open={open}
      onOpenChange={setOpen}
      className="merchant-pid-filter"
      trigger={(props) => (
        <TkButton {...props}>
          {value ? (
            <TkPrivate>{value.merchantPid}</TkPrivate>
          ) : (
            t("ecommerce.affiliateWorkspace.workbench.merchantPidFilter")
          )}
        </TkButton>
      )}
    >
      <TkFormStack gap="md" className="merchant-pid-filter-body">
        <form
          className="tk-v1-form-action-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim() || loading) return;
            setSearched(true);
            void lookup({ variables: { merchantPid: draft.trim() } });
          }}
        >
          <TkField
            label={t("ecommerce.affiliateWorkspace.workbench.merchantPidFilter")}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setSearched(false);
            }}
            type="search"
          />
          <TkButton type="submit" disabled={!draft.trim() || loading}>
            {loading
              ? t("common.loading")
              : t("ecommerce.affiliateWorkspace.workbench.searchCreator")}
          </TkButton>
        </form>
        {value ? (
          <TkPanel variant="subtle" padding="none">
            <TkPanelBody>
              <TkCluster gap="sm" justify="between">
                <TkHoverTip onlyWhenClipped
                  className="tk-v1-table-truncate"
                  label={`${value.name} · ${value.merchantPid}`}
                >
                  <TkPrivate>{value.name}</TkPrivate> · <TkPrivate>{value.merchantPid}</TkPrivate>
                </TkHoverTip>
                <TkButton size="sm" variant="ghost" onClick={() => onChange(null)}>
                  {t("ecommerce.affiliateWorkspace.workbench.clearProducts")}
                </TkButton>
              </TkCluster>
            </TkPanelBody>
          </TkPanel>
        ) : null}
        {searched && error ? (
          <TkAlert tone="danger">
            {t("ecommerce.affiliateWorkspace.workbench.merchantPidLoadFailed")}
          </TkAlert>
        ) : null}
        {searched && !loading && !error && !result ? (
          <TkAlert tone="info">
            {t("ecommerce.affiliateWorkspace.workbench.merchantPidNotFound")}
          </TkAlert>
        ) : null}
        {searched && !loading && result ? (
          <TkPanel variant="subtle" padding="none">
            <TkPanelBody>
              <TkFormStack gap="sm">
                <strong>
                  <TkPrivate>{result.name}</TkPrivate>
                </strong>
                <TkText as="p" tone="muted" size="supporting">
                  <TkPrivate>{result.merchantPid}</TkPrivate> ·{" "}
                  {t("ecommerce.affiliateWorkspace.workbench.merchantPidBindings", {
                    count: result.bindingCount,
                  })}
                </TkText>
                {result.status === GQL.ProductKnowledgeStatus.Archived ? (
                  <TkAlert tone="warning">
                    {t("ecommerce.affiliateWorkspace.workbench.merchantPidArchived")}
                  </TkAlert>
                ) : result.bindingCount === 0 ? (
                  <TkAlert tone="warning">
                    {t("ecommerce.affiliateWorkspace.workbench.merchantPidUnbound")}
                  </TkAlert>
                ) : null}
                <div>
                  <TkButton
                    size="sm"
                    variant="secondary"
                    disabled={!selectable}
                    onClick={() => {
                      onChange({
                        id: result.id,
                        merchantPid: result.merchantPid,
                        name: result.name,
                        bindingCount: result.bindingCount,
                      });
                      setOpen(false);
                    }}
                  >
                    {t("ecommerce.affiliateWorkspace.workbench.merchantPidSelect")}
                  </TkButton>
                </div>
              </TkFormStack>
            </TkPanelBody>
          </TkPanel>
        ) : null}
        {shopScoped ? (
          <TkText as="p" tone="muted" size="supporting">
            {t("ecommerce.affiliateWorkspace.workbench.merchantPidShopScope")}
          </TkText>
        ) : null}
      </TkFormStack>
    </TkPopover>
  );
}
