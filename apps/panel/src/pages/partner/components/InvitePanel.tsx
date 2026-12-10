import { useTranslation } from "react-i18next";
import { CheckIcon, CopyIcon } from "../../../components/icons.js";
import {
  TkButton,
  TkCluster,
  TkField,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkStack,
  TkText,
} from "../../../components/design-system/index.js";
import { useCopyFeedback } from "../../../hooks/useCopyFeedback.js";
import { agentInviteLink } from "../../../lib/external-links.js";

/** The agent's invite link and code, with a copy button for each. */
export function InvitePanel({ inviteCode }: { inviteCode: string }) {
  const { t } = useTranslation();
  const { copied, copy } = useCopyFeedback<"link" | "code">();
  const link = agentInviteLink(inviteCode);
  return (
    <TkPanel as="section" padding="none">
      <TkPanelHeader
        headingLevel={2}
        title={t("partner.invite.title")}
        description={t("partner.invite.description")}
      />
      <TkPanelBody padding="md">
        <TkStack>
          <TkCluster gap="md" align="end">
            <TkField label={t("partner.invite.linkLabel")} hideLabel width="lg" readOnly value={link} />
            <TkButton
              variant="primary"
              leadingIcon={copied === "link" ? <CheckIcon /> : <CopyIcon />}
              onClick={() => void copy("link", link)}
            >
              {copied === "link" ? t("common.copied") : t("partner.invite.copyLink")}
            </TkButton>
          </TkCluster>
          <TkCluster gap="md">
            <TkText tone="secondary">
              {t("partner.invite.codeLabel")} <strong>{inviteCode}</strong>
            </TkText>
            <TkButton
              size="sm"
              variant="ghost"
              leadingIcon={copied === "code" ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              onClick={() => void copy("code", inviteCode)}
            >
              {copied === "code" ? t("common.copied") : t("partner.invite.copyCode")}
            </TkButton>
          </TkCluster>
        </TkStack>
      </TkPanelBody>
    </TkPanel>
  );
}
