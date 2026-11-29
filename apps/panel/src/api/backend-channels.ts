import type { GQL } from "@rivonclaw/core";
import { getClient } from "./apollo-client.js";
import {
  AGENT_CHANNEL_GROUPS_QUERY,
  AGENT_CHANNEL_PEERS_QUERY,
  APPROVE_CHANNEL_PEER_MUTATION,
  CONNECT_FEISHU_CHANNEL_MUTATION,
  DISCONNECT_CHANNEL_ACCOUNT_MUTATION,
  POLL_WECHAT_CHANNEL_LOGIN_MUTATION,
  REJECT_CHANNEL_PEER_MUTATION,
  START_WECHAT_CHANNEL_LOGIN_MUTATION,
} from "./backend-channels-queries.js";

export type BackendChannelAccount = GQL.AgentChannelAccount;
export type BackendChannelGroup = GQL.AgentChannelGroup;
export type BackendChannelPeer = GQL.AgentChannelPeer;
export type WechatLoginStart = GQL.AgentChannelLoginStart;
export type WechatLoginProgress = GQL.AgentChannelLoginProgress;

/** The error code the Backend answers with when channels are off, or off for this person. */
export const CHANNELS_DISABLED_CODE = "AGENT_CHANNELS_DISABLED";

interface GraphQLErrorLike {
  extensions?: { code?: unknown };
}

/** True when the Backend refused because channels are not enabled for this account. */
export function isChannelsDisabledError(error: unknown): boolean {
  const list = (error as { errors?: readonly GraphQLErrorLike[]; graphQLErrors?: readonly GraphQLErrorLike[] } | null);
  const errors = list?.errors ?? list?.graphQLErrors ?? [];
  return errors.some((entry) => entry.extensions?.code === CHANNELS_DISABLED_CODE);
}

export interface ConnectFeishuInput {
  appId: string;
  appSecret: string;
  displayName: string | null;
  domain: GQL.FeishuDomain;
}

/**
 * Everything the channels page asks of the Backend. The page and its controller depend on this
 * interface only, so tests drive them with a fake instead of a network.
 */
export interface BackendChannelsApi {
  groups(): Promise<BackendChannelGroup[]>;
  peers(channelAccountId: string): Promise<BackendChannelPeer[]>;
  connectFeishu(input: ConnectFeishuInput): Promise<BackendChannelAccount>;
  startWechatLogin(): Promise<WechatLoginStart>;
  /** One status read, up to ~8 s on the Backend; call again until CONFIRMED, EXPIRED or FAILED. */
  pollWechatLogin(loginId: string, verifyCode: string | null): Promise<WechatLoginProgress>;
  disconnect(channelAccountId: string): Promise<void>;
  approvePeer(peerRecordId: string): Promise<BackendChannelPeer>;
  rejectPeer(peerRecordId: string): Promise<BackendChannelPeer>;
}

async function query<T>(document: Parameters<ReturnType<typeof getClient>["query"]>[0]["query"], variables: Record<string, unknown>): Promise<T> {
  const result = await getClient().query<T>({ query: document, variables, fetchPolicy: "no-cache" });
  if (result.error) throw result.error;
  return result.data as T;
}

async function mutate<T>(document: Parameters<ReturnType<typeof getClient>["mutate"]>[0]["mutation"], variables: Record<string, unknown>): Promise<T> {
  const result = await getClient().mutate<T>({ mutation: document, variables });
  if (result.error) throw result.error;
  return result.data as T;
}

export const backendChannelsApi: BackendChannelsApi = {
  async groups() {
    return (await query<{ agentChannelGroups: BackendChannelGroup[] }>(AGENT_CHANNEL_GROUPS_QUERY, {})).agentChannelGroups;
  },
  async peers(channelAccountId) {
    return (await query<{ agentChannelPeers: BackendChannelPeer[] }>(AGENT_CHANNEL_PEERS_QUERY, { channelAccountId }))
      .agentChannelPeers;
  },
  async connectFeishu(input) {
    return (await mutate<{ connectFeishuChannel: BackendChannelAccount }>(CONNECT_FEISHU_CHANNEL_MUTATION, { ...input }))
      .connectFeishuChannel;
  },
  async startWechatLogin() {
    return (await mutate<{ startWechatChannelLogin: WechatLoginStart }>(START_WECHAT_CHANNEL_LOGIN_MUTATION, {}))
      .startWechatChannelLogin;
  },
  async pollWechatLogin(loginId, verifyCode) {
    return (
      await mutate<{ pollWechatChannelLogin: WechatLoginProgress }>(POLL_WECHAT_CHANNEL_LOGIN_MUTATION, { loginId, verifyCode })
    ).pollWechatChannelLogin;
  },
  async disconnect(channelAccountId) {
    await mutate(DISCONNECT_CHANNEL_ACCOUNT_MUTATION, { channelAccountId });
  },
  async approvePeer(peerRecordId) {
    return (await mutate<{ approveChannelPeer: BackendChannelPeer }>(APPROVE_CHANNEL_PEER_MUTATION, { peerRecordId }))
      .approveChannelPeer;
  },
  async rejectPeer(peerRecordId) {
    return (await mutate<{ rejectChannelPeer: BackendChannelPeer }>(REJECT_CHANNEL_PEER_MUTATION, { peerRecordId }))
      .rejectChannelPeer;
  },
};
