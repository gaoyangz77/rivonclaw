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
  feishuDomain
  feishuSetup {
    outcome
    checkedAt
    appName
    versionLabel
    errorCode
    errorMessage
    items {
      key
      status
      missingScopes
      cardCallbackProblem
      visiblePeople
      visibleDepartments
      visibleGroups
      onlyCreator
    }
  }
  status
  statusMessage
  lastConnectedAt
  lastInboundAt
  pausedUntil
  contactPolicy
  loginPeerId
  managerUserId
  managerName
  createdAt
`;

const PEER_FIELDS = `
  id
  channelAccountId
  platform
  channelAccountName
  peerId
  displayName
  assignedUserId
  assigneeName
  assignedExplicitly
  assignedAt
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

/** Create and connect a new Feishu bot by scan; the QR code is Feishu's own page for the new app. */
export const START_FEISHU_CHANNEL_REGISTRATION_MUTATION = gql`
  mutation StartFeishuChannelRegistration {
    startFeishuChannelRegistration {
      loginId
      qrcodeUrl
      expiresAt
    }
  }
`;

export const POLL_FEISHU_CHANNEL_REGISTRATION_MUTATION = gql`
  mutation PollFeishuChannelRegistration($loginId: ID!) {
    pollFeishuChannelRegistration(loginId: $loginId) {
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

export const AGENT_ASSIGNED_CHANNEL_PEERS_QUERY = gql`
  query AgentAssignedChannelPeers {
    agentAssignedChannelPeers {
      ${PEER_FIELDS}
    }
  }
`;

/** The people an owner can assign a recipient to (besides the main account itself). */
export const CHANNEL_ASSIGNEE_MEMBERS_QUERY = gql`
  query ChannelAssigneeMembers {
    accountMembers {
      id
      email
      name
      disabled
    }
  }
`;

export const ASSIGN_CHANNEL_PEER_MUTATION = gql`
  mutation AssignChannelPeer($peerRecordId: ID!, $userId: ID) {
    assignChannelPeer(peerRecordId: $peerRecordId, userId: $userId) {
      ${PEER_FIELDS}
    }
  }
`;

export const RENAME_CHANNEL_PEER_MUTATION = gql`
  mutation RenameChannelPeer($peerRecordId: ID!, $displayName: String) {
    renameChannelPeer(peerRecordId: $peerRecordId, displayName: $displayName) {
      ${PEER_FIELDS}
    }
  }
`;

export const RENAME_CHANNEL_ACCOUNT_MUTATION = gql`
  mutation RenameChannelAccount($channelAccountId: ID!, $displayName: String) {
    renameChannelAccount(channelAccountId: $channelAccountId, displayName: $displayName) {
      ${ACCOUNT_FIELDS}
    }
  }
`;

/** Read the Feishu app's setup from Feishu again and store it on the account. */
export const CHECK_FEISHU_CHANNEL_SETUP_MUTATION = gql`
  mutation CheckFeishuChannelSetup($channelAccountId: ID!) {
    checkFeishuChannelSetup(channelAccountId: $channelAccountId) {
      ${ACCOUNT_FIELDS}
    }
  }
`;
