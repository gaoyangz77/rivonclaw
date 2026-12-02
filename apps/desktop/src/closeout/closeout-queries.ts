/** GraphQL documents for the Desktop closeout (ADR-134). Response types live in closeout-types.ts. */

export const SUBMIT_DESKTOP_CLOSEOUT_MUTATION = `
  mutation SubmitDesktopCloseout($input: DesktopCloseoutInput!) {
    submitDesktopCloseout(input: $input) {
      submittedAt
      wechatAccounts
      feishuAccounts
      scheduledTasks
      files
    }
  }
`;

export const DESKTOP_CLOSEOUT_STATUS_QUERY = `
  query DesktopCloseoutStatus($deviceId: String!) {
    desktopCloseoutStatus(deviceId: $deviceId) {
      submitted
      submittedAt
      lastReleaseRequestId
      lastReleasedAt
    }
  }
`;

export const DESKTOP_CLOSEOUT_COMMANDS_SUBSCRIPTION = `
  subscription DesktopCloseoutCommands($deviceId: String!) {
    desktopCloseoutCommands(deviceId: $deviceId) {
      requestId
      kind
      channelAccountIds
      issuedAt
    }
  }
`;
