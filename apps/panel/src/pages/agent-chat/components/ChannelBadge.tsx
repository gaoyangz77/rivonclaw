import { useTranslation } from "react-i18next";
import { MessagesSquare } from "lucide-react";
import {
  TkChatChannelTag,
  TkChatReadOnlyBar,
  TkEmptyState,
} from "../../../components/design-system/index.js";

export type ChatChannel = "FEISHU" | "WECHAT";

/** The name of a messaging app as the person reads it (the channels page owns the wording). */
export function useChannelName(channel: ChatChannel): string {
  const { t } = useTranslation();
  return t(`backendChannels.platform.${channel}.name`);
}

/** Marks a chat that is a conversation with the person's Feishu or WeChat bot. */
export function ChannelBadge({ channel }: { channel: ChatChannel }) {
  return <TkChatChannelTag channel={channel} label={useChannelName(channel)} />;
}

/** Takes the composer's place: a conversation with a messaging app is answered in that app. */
export function ChannelReadOnlyNotice({ channel }: { channel: ChatChannel }) {
  const { t } = useTranslation();
  return (
    <TkChatReadOnlyBar tag={t("agentChat.channel.readOnlyTag")}>
      {t("agentChat.channel.readOnly", { channel: useChannelName(channel) })}
    </TkChatReadOnlyBar>
  );
}

/** A conversation with a messaging app that has no messages yet: nothing to start from here. */
export function ChannelEmptyState({ channel }: { channel: ChatChannel }) {
  const { t } = useTranslation();
  return (
    <TkEmptyState
      icon={<MessagesSquare size={20} strokeWidth={1.75} aria-hidden="true" />}
      title={t("agentChat.channel.empty", { channel: useChannelName(channel) })}
    />
  );
}
