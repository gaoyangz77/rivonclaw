import { useTranslation } from "react-i18next";
import { TkAlert, TkBadge, TkEmptyState } from "../../../components/design-system/index.js";

export type ChatChannel = "FEISHU" | "WECHAT";

/** The name of a messaging app as the person reads it (the channels page owns the wording). */
export function useChannelName(channel: ChatChannel): string {
  const { t } = useTranslation();
  return t(`backendChannels.platform.${channel}.name`);
}

/** Marks a chat that is a conversation with the person's Feishu or WeChat bot. */
export function ChannelBadge({ channel }: { channel: ChatChannel }) {
  return <TkBadge tone="info">{useChannelName(channel)}</TkBadge>;
}

/** Takes the composer's place: a conversation with a messaging app is answered in that app. */
export function ChannelReadOnlyNotice({ channel }: { channel: ChatChannel }) {
  const { t } = useTranslation();
  return <TkAlert tone="info" title={t("agentChat.channel.readOnly", { channel: useChannelName(channel) })} />;
}

/** A conversation with a messaging app that has no messages yet: nothing to start from here. */
export function ChannelEmptyState({ channel }: { channel: ChatChannel }) {
  const { t } = useTranslation();
  return <TkEmptyState title={t("agentChat.channel.empty", { channel: useChannelName(channel) })} />;
}
