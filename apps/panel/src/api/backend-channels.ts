import type { GQL } from "@rivonclaw/core";
import { getClient } from "./apollo-client.js";
import {
  AGENT_CHANNEL_GROUPS_QUERY,
  AGENT_CHANNEL_PEERS_QUERY,
  AGENT_ASSIGNED_CHANNEL_PEERS_QUERY,
  APPROVE_CHANNEL_PEER_MUTATION,
  ASSIGN_CHANNEL_PEER_MUTATION,
  CHANNEL_ASSIGNEE_MEMBERS_QUERY,
  CHECK_FEISHU_CHANNEL_SETUP_MUTATION,
  CONNECT_FEISHU_CHANNEL_MUTATION,
  DISCONNECT_CHANNEL_ACCOUNT_MUTATION,
  POLL_FEISHU_CHANNEL_REGISTRATION_MUTATION,
  POLL_WECHAT_CHANNEL_LOGIN_MUTATION,
  REJECT_CHANNEL_PEER_MUTATION,
  RENAME_CHANNEL_ACCOUNT_MUTATION,
  RENAME_CHANNEL_PEER_MUTATION,
  START_FEISHU_CHANNEL_REGISTRATION_MUTATION,
  START_WECHAT_CHANNEL_LOGIN_MUTATION,
} from "./backend-channels-queries.js";

export type BackendChannelAccount = GQL.AgentChannelAccount;
export type BackendFeishuSetup = GQL.AgentFeishuSetup;
export type BackendChannelGroup = GQL.AgentChannelGroup;
export type BackendChannelPeer = GQL.AgentChannelPeer;
/** A person of the account a recipient can be assigned to. */
export interface ChannelAssignee {
  id: string;
  name: string | null;
  email: string;
}

export type WechatLoginStart = GQL.AgentChannelLoginStart;
export type WechatLoginProgress = GQL.AgentChannelLoginProgress;
export type FeishuRegistrationStart = GQL.AgentChannelLoginStart;
export type FeishuRegistrationProgress = GQL.AgentChannelLoginProgress;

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
  /** Create a new Feishu bot by scan. Plan-gated like `connectFeishu`; throws the plan refusal. */
  startFeishuRegistration(): Promise<FeishuRegistrationStart>;
  /**
   * One status read; it answers at once, so the caller waits ~2 s between calls until CONFIRMED,
   * EXPIRED or FAILED. A changed `qrcodeUrl` means Feishu refreshed the code.
   */
  pollFeishuRegistration(loginId: string): Promise<FeishuRegistrationProgress>;
  startWechatLogin(): Promise<WechatLoginStart>;
  /** One status read, up to ~8 s on the Backend; call again until CONFIRMED, EXPIRED or FAILED. */
  pollWechatLogin(loginId: string, verifyCode: string | null): Promise<WechatLoginProgress>;
  disconnect(channelAccountId: string): Promise<void>;
  approvePeer(peerRecordId: string): Promise<BackendChannelPeer>;
  rejectPeer(peerRecordId: string): Promise<BackendChannelPeer>;
  /** The recipients that belong to the signed-in person (a member's view). */
  assignedPeers(): Promise<BackendChannelPeer[]>;
  /** The sub-accounts an owner can assign recipients to; disabled ones are left out. */
  assignees(): Promise<ChannelAssignee[]>;
  /** `userId` null clears the assignment. Owner only. */
  assignPeer(peerRecordId: string, userId: string | null): Promise<BackendChannelPeer>;
  /** A blank or null name clears it. */
  renamePeer(peerRecordId: string, displayName: string | null): Promise<BackendChannelPeer>;
  renameAccount(channelAccountId: string, displayName: string | null): Promise<BackendChannelAccount>;
  /** Read the Feishu app's setup from Feishu again; answers the account with its fresh `feishuSetup`. */
  checkFeishuSetup(channelAccountId: string): Promise<BackendChannelAccount>;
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
  async startFeishuRegistration() {
    return (await mutate<{ startFeishuChannelRegistration: FeishuRegistrationStart }>(START_FEISHU_CHANNEL_REGISTRATION_MUTATION, {}))
      .startFeishuChannelRegistration;
  },
  async pollFeishuRegistration(loginId) {
    return (
      await mutate<{ pollFeishuChannelRegistration: FeishuRegistrationProgress }>(POLL_FEISHU_CHANNEL_REGISTRATION_MUTATION, { loginId })
    ).pollFeishuChannelRegistration;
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
  async assignedPeers() {
    return (await query<{ agentAssignedChannelPeers: BackendChannelPeer[] }>(AGENT_ASSIGNED_CHANNEL_PEERS_QUERY, {}))
      .agentAssignedChannelPeers;
  },
  async assignees() {
    const { accountMembers } = await query<{ accountMembers: (ChannelAssignee & { disabled: boolean })[] }>(
      CHANNEL_ASSIGNEE_MEMBERS_QUERY,
      {},
    );
    return accountMembers.filter((member) => !member.disabled).map(({ id, name, email }) => ({ id, name, email }));
  },
  async assignPeer(peerRecordId, userId) {
    return (await mutate<{ assignChannelPeer: BackendChannelPeer }>(ASSIGN_CHANNEL_PEER_MUTATION, { peerRecordId, userId }))
      .assignChannelPeer;
  },
  async renamePeer(peerRecordId, displayName) {
    return (await mutate<{ renameChannelPeer: BackendChannelPeer }>(RENAME_CHANNEL_PEER_MUTATION, { peerRecordId, displayName }))
      .renameChannelPeer;
  },
  async renameAccount(channelAccountId, displayName) {
    return (
      await mutate<{ renameChannelAccount: BackendChannelAccount }>(RENAME_CHANNEL_ACCOUNT_MUTATION, { channelAccountId, displayName })
    ).renameChannelAccount;
  },
  async checkFeishuSetup(channelAccountId) {
    return (
      await mutate<{ checkFeishuChannelSetup: BackendChannelAccount }>(CHECK_FEISHU_CHANNEL_SETUP_MUTATION, { channelAccountId })
    ).checkFeishuChannelSetup;
  },
};
