import { gql } from "@apollo/client/core";

/**
 * Backend channels (`agentChannel*`, ADR-123 decisions 12 and 13): Feishu apps and WeChat bots that
 * run on the backend. Every document is validated against the Backend schema by
 * `backend-channels-queries-schema.test.ts`.
 */

const ACCOUNT_FIELDS = `
  id
  platform
  platformAccountId
  displayName
  status
  statusMessage
  lastConnectedAt
  lastInboundAt
  pausedUntil
  contactPolicy
  loginPeerId
  createdAt
`;

const PEER_FIELDS = `
  id
  channelAccountId
  peerId
  displayName
  status
  source
  requestPreview
  requestedAt
  decidedAt
  lastInboundAt
  chatSessionId
`;

export const AGENT_CHANNEL_GROUPS_QUERY = gql`
  query AgentChannelGroups {
    agentChannelGroups {
      platform
      accounts {
        ${ACCOUNT_FIELDS}
      }
    }
  }
`;

export const AGENT_CHANNEL_PEERS_QUERY = gql`
  query AgentChannelPeers($channelAccountId: ID!) {
    agentChannelPeers(channelAccountId: $channelAccountId) {
      ${PEER_FIELDS}
    }
  }
`;

export const CONNECT_FEISHU_CHANNEL_MUTATION = gql`
  mutation ConnectFeishuChannel($appId: String!, $appSecret: String!, $displayName: String, $domain: FeishuDomain! = FEISHU) {
    connectFeishuChannel(appId: $appId, appSecret: $appSecret, displayName: $displayName, domain: $domain) {
      ${ACCOUNT_FIELDS}
    }
  }
`;

export const START_WECHAT_CHANNEL_LOGIN_MUTATION = gql`
  mutation StartWechatChannelLogin {
    startWechatChannelLogin {
      loginId
      qrcodeUrl
      expiresAt
    }
  }
`;

export const POLL_WECHAT_CHANNEL_LOGIN_MUTATION = gql`
  mutation PollWechatChannelLogin($loginId: ID!, $verifyCode: String) {
    pollWechatChannelLogin(loginId: $loginId, verifyCode: $verifyCode) {
      state
      qrcodeUrl
      message
      account {
        ${ACCOUNT_FIELDS}
      }
    }
  }
`;

export const DISCONNECT_CHANNEL_ACCOUNT_MUTATION = gql`
  mutation DisconnectChannelAccount($channelAccountId: ID!) {
    disconnectChannelAccount(channelAccountId: $channelAccountId)
  }
`;

export const APPROVE_CHANNEL_PEER_MUTATION = gql`
  mutation ApproveChannelPeer($peerRecordId: ID!) {
    approveChannelPeer(peerRecordId: $peerRecordId) {
      ${PEER_FIELDS}
    }
  }
`;

export const REJECT_CHANNEL_PEER_MUTATION = gql`
  mutation RejectChannelPeer($peerRecordId: ID!) {
    rejectChannelPeer(peerRecordId: $peerRecordId) {
      ${PEER_FIELDS}
    }
  }
`;
