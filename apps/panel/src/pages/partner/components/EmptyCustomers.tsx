import { useTranslation } from "react-i18next";
import { CheckIcon, CopyIcon, UserPlusIcon } from "../../../components/icons.js";
import {
  TkButton,
  TkEmptyState,
  TkPanel,
  TkPanelBody,
} from "../../../components/design-system/index.js";
import { useCopyFeedback } from "../../../hooks/useCopyFeedback.js";
import { agentInviteLink } from "../../../lib/external-links.js";

/** A new agent has no customers yet: say what will appear and how to get it. */
export function EmptyCustomers({ inviteCode }: { inviteCode: string | null }) {
  const { t } = useTranslation();
  const { copied, copy } = useCopyFeedback<"link">();
  return (
    <TkPanel as="section" padding="none">
      <TkPanelBody>
        <TkEmptyState
          icon={<UserPlusIcon size={20} />}
          title={t("partner.empty.title")}
          description={t("partner.empty.description")}
          action={
            inviteCode ? (
              <TkButton
                variant="primary"
                leadingIcon={copied === "link" ? <CheckIcon /> : <CopyIcon />}
                onClick={() => void copy("link", agentInviteLink(inviteCode, "website"))}
              >
                {copied === "link" ? t("common.copied") : t("partner.empty.copyLink")}
              </TkButton>
            ) : undefined
          }
        />
      </TkPanelBody>
    </TkPanel>
  );
}
