import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import {
  TkEmptyState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
} from "../../components/design-system/index.js";
import { SubAccountsSection } from "./components/SubAccountsSection.js";

/**
 * Members & permissions: sub-accounts and roles, for the account owner only. A member who opens
 * the address gets an owner-only notice rather than an empty page.
 */
export const AccountMembersPage = observer(function AccountMembersPage() {
  const { t } = useTranslation();
  const user = useEntityStore().currentUser;

  return (
    <TkPageFrame className="account-page" data-tutorial-id="account-members-page">
      <TkPageHeader title={t("accountMembers.title")} description={t("accountMembers.description")} />
      {user?.isOwner ? (
        <SubAccountsSection />
      ) : (
        <TkPanel padding="none">
          <TkPanelBody>
            <TkEmptyState
              title={t("accountMembers.ownerOnlyTitle")}
              description={t("accountMembers.ownerOnlyDescription")}
            />
          </TkPanelBody>
        </TkPanel>
      )}
    </TkPageFrame>
  );
});
