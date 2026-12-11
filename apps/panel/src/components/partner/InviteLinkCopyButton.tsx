import { useTranslation } from "react-i18next";
import { CheckIcon, CopyIcon } from "../icons.js";
import { TkButton, TkTooltip } from "../design-system/index.js";
import { useCopyFeedback } from "../../hooks/useCopyFeedback.js";
import { agentInviteLink, type AgentInviteLinkTarget } from "../../lib/external-links.js";

const LABEL_KEY: Record<AgentInviteLinkTarget, { copy: string; tip: string }> = {
  website: { copy: "partner.invite.copyWebsiteLink", tip: "partner.invite.websiteLinkTip" },
  app: { copy: "partner.invite.copyAppLink", tip: "partner.invite.appLinkTip" },
};

/**
 * Copies one of an agent's two invite links (ADR-152): the website home page or the app's sign-in
 * page. The tooltip says where the link lands and which customer it suits.
 */
export function InviteLinkCopyButton({
  inviteCode,
  target,
  variant = "secondary",
  size,
}: {
  inviteCode: string;
  target: AgentInviteLinkTarget;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm";
}) {
  const { t } = useTranslation();
  const { copied, copy } = useCopyFeedback<"link">();
  const keys = LABEL_KEY[target];
  const iconSize = size === "sm" ? 14 : undefined;
  return (
    <TkTooltip
      label={t(keys.tip)}
      trigger={(props) => (
        <TkButton
          {...props}
          variant={variant}
          size={size}
          leadingIcon={copied ? <CheckIcon size={iconSize} /> : <CopyIcon size={iconSize} />}
          onClick={() => void copy("link", agentInviteLink(inviteCode, target))}
        >
          {copied ? t("common.copied") : t(keys.copy)}
        </TkButton>
      )}
    />
  );
}
