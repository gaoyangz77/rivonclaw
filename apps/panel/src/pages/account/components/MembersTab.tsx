import { useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkButton,
  TkChoiceSelect,
  TkEmptyState,
  TkField,
  TkFilterBar,
  TkLoadingState,
  TkPagination,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkTableFrame,
  TkText,
  TkVisuallyHidden,
} from "../../../components/design-system/index.js";
import { UserPlusIcon } from "../../../components/icons.js";
import { PlanSubAccountCounter } from "../../../components/billing/PlanNotices.js";
import { scopeShopsFrom } from "../../../lib/affiliate-bd-shop-scope.js";
import {
  filterBarLabels,
  paginationLabels,
  paginationPageSizeLabels,
  paginationSummary,
} from "../../../lib/pattern-labels.js";
import { shopDisplayLabel } from "../../../lib/shop-display.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useRoleDisplayName } from "../hooks/useRoleDisplayName.js";
import type { AccountMember, AccountRole } from "../hooks/useSubAccounts.js";
import {
  DEFAULT_MEMBER_PAGE_SIZE,
  MEMBER_PAGE_SIZES,
  NO_MEMBER_FILTERS,
  filterMembers,
  hasMemberFilters,
  pageCountOf,
  pageOf,
  type MemberFilters,
  type MemberStatusFilter,
} from "../member-filter.js";
import { memberEditTarget } from "../member-edit-target.js";
import { memberShopRange, type MemberShopRangeSources } from "../member-shop-range.js";
import { MemberRow, type MemberRowActions, type MemberRowState } from "./MemberRow.js";

/**
 * The Members tab, a list page (Design System README 6.19): one panel with the title and the
 * "new member" action, the filter bar, the members table and the pagination. Every sub-account is
 * one row, a business developer too; the filters and the pages work on the loaded members.
 */
export const MembersTab = observer(function MembersTab({
  members,
  roles,
  loading,
  filters,
  onFiltersChange,
  sources,
  canCreate,
  onCreate,
  actions,
  rowState,
}: {
  members: AccountMember[];
  roles: AccountRole[];
  loading: boolean;
  filters: MemberFilters;
  onFiltersChange: (filters: MemberFilters) => void;
  sources: MemberShopRangeSources;
  canCreate: boolean;
  onCreate: () => void;
  actions: MemberRowActions;
  rowState: MemberRowState;
}) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const { ofRole, ofMember, describeMember } = useRoleDisplayName(roles);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_MEMBER_PAGE_SIZE);
  const filterLabels = filterBarLabels(t);

  // The shops the filter offers, read as plain data at render (never held across a store refresh).
  const shops = scopeShopsFrom(entityStore.shops);
  const shopOptions = shops
    .map((shop) => ({ shop, label: shopDisplayLabel(shop, shop.id) }))
    .sort((a, b) => a.label.text.localeCompare(b.label.text));

  const filtered = filterMembers(
    members,
    filters,
    (member) => memberShopRange(member, sources),
    (shopId) => shops.find((shop) => shop.id === shopId) ?? null,
  );
  const pageCount = pageCountOf(filtered.length, pageSize);
  const page = Math.min(pageNumber, pageCount);
  const visible = pageOf(filtered, page, pageSize);

  function changeFilters(next: Partial<MemberFilters>) {
    setPageNumber(1);
    onFiltersChange({ ...filters, ...next });
  }

  return (
    <TkPanel as="section" padding="none" clip data-tutorial-id="account-members">
      <TkPanelHeader
        headingLevel={2}
        title={t("subAccounts.title")}
        actions={
          <>
            <TkText tone="muted" size="supporting">
              <PlanSubAccountCounter />
            </TkText>
            <TkButton
              variant="primary"
              leadingIcon={<UserPlusIcon />}
              onClick={onCreate}
              disabled={!canCreate}
            >
              {t("subAccounts.createMember")}
            </TkButton>
          </>
        }
      />
      <TkFilterBar
        label={filterLabels.label}
        search={
          <TkField
            type="search"
            width="lg"
            label={t("subAccounts.searchMembers")}
            placeholder={t("subAccounts.searchMembersPlaceholder")}
            value={filters.search}
            onChange={(event) => changeFilters({ search: event.target.value })}
          />
        }
        filters={[
          <TkChoiceSelect
            key="role"
            label={t("subAccounts.filterRole")}
            width="sm"
            value={filters.roleId}
            onChange={(roleId) => changeFilters({ roleId })}
            options={[
              { value: "", label: t("subAccounts.filterAll") },
              ...roles.map((role) => ({ value: role.id, label: ofRole(role) })),
            ]}
          />,
          <TkChoiceSelect
            key="shop"
            label={t("subAccounts.filterShop")}
            width="md"
            value={filters.shopId}
            onChange={(shopId) => changeFilters({ shopId })}
            searchable
            options={[
              { value: "", label: t("subAccounts.filterAllShops") },
              ...shopOptions.map(({ shop, label }) => ({
                value: shop.id,
                label: label.text,
                sensitive: label.sensitive,
              })),
            ]}
          />,
          <TkChoiceSelect
            key="status"
            label={t("subAccounts.filterStatus")}
            width="sm"
            value={filters.status}
            onChange={(status) => changeFilters({ status: status as MemberStatusFilter })}
            options={[
              { value: "", label: t("subAccounts.filterAll") },
              { value: "ACTIVE", label: t("subAccounts.statusActive") },
              { value: "DISABLED", label: t("subAccounts.statusDisabled") },
            ]}
          />,
        ]}
        reset={{
          label: filterLabels.reset,
          disabled: !hasMemberFilters(filters),
          onClick: () => changeFilters(NO_MEMBER_FILTERS),
        }}
      />
      {visible.length > 0 ? (
        <>
          <TkTableFrame variant="embedded">
            <table>
              <thead>
                <tr>
                  <th>{t("subAccounts.columnMember")}</th>
                  <th>{t("subAccounts.columnRole")}</th>
                  <th>{t("subAccounts.columnShops")}</th>
                  <th>{t("subAccounts.columnStatus")}</th>
                  <th>{t("subAccounts.columnAdded")}</th>
                  <th className="tk-v1-table-cell-end">
                    <TkVisuallyHidden>{t("subAccounts.columnActions")}</TkVisuallyHidden>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((member) => (
                  <MemberRow
                    key={member.id}
                    member={member}
                    roleLabel={ofMember(member)}
                    roleHint={describeMember(member)}
                    range={memberShopRange(member, sources)}
                    editTarget={memberEditTarget(member, sources)}
                    actions={actions}
                    state={rowState}
                  />
                ))}
              </tbody>
            </table>
          </TkTableFrame>
          <TkPanelFooter>
            <TkPagination
              {...paginationLabels(t)}
              summary={paginationSummary(t, {
                page,
                pageSize,
                shown: visible.length,
                total: filtered.length,
              })}
              page={page}
              pageCount={pageCount}
              onPageChange={setPageNumber}
              pageSize={{
                ...paginationPageSizeLabels(t),
                value: pageSize,
                options: MEMBER_PAGE_SIZES,
                onChange: (size) => {
                  setPageSize(size);
                  setPageNumber(1);
                },
              }}
            />
          </TkPanelFooter>
        </>
      ) : (
        <TkPanelBody>
          {loading && members.length === 0 ? (
            <TkLoadingState label={t("common.loading")} />
          ) : members.length === 0 ? (
            <TkEmptyState title={t("subAccounts.noMembers")} />
          ) : (
            <div role="status">
              <TkEmptyState title={t("subAccounts.noMatchingMembers")} />
            </div>
          )}
        </TkPanelBody>
      )}
    </TkPanel>
  );
});
