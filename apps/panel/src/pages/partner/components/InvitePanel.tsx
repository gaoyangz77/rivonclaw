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
import { InviteLinkCopyButton } from "../../../components/partner/InviteLinkCopyButton.js";
import { useCopyFeedback } from "../../../hooks/useCopyFeedback.js";
import { agentInviteLink, type AgentInviteLinkTarget } from "../../../lib/external-links.js";

const LINKS: { target: AgentInviteLinkTarget; labelKey: string }[] = [
  { target: "website", labelKey: "partner.invite.websiteLinkLabel" },
  { target: "app", labelKey: "partner.invite.appLinkLabel" },
];

/** The agent's two invite links (website, app) and code, with a copy button for each. */
export function InvitePanel({ inviteCode }: { inviteCode: string }) {
  const { t } = useTranslation();
  const { copied, copy } = useCopyFeedback<"code">();
  return (
    <TkPanel as="section" padding="none">
      <TkPanelHeader
        headingLevel={2}
        title={t("partner.invite.title")}
        description={t("partner.invite.description")}
      />
      <TkPanelBody padding="md">
        <TkStack>
          {LINKS.map(({ target, labelKey }) => (
            <TkCluster key={target} gap="md" align="end">
              <TkField
                label={t(labelKey)}
                width="lg"
                readOnly
                value={agentInviteLink(inviteCode, target)}
              />
              <InviteLinkCopyButton
                inviteCode={inviteCode}
                target={target}
                variant={target === "website" ? "primary" : "secondary"}
              />
            </TkCluster>
          ))}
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
