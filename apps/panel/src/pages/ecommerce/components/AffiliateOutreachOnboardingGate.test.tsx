// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  EMAIL_ACCOUNT_BINDINGS_QUERY,
  MICROSOFT_GRAPH_CONNECTOR_STATUS_QUERY,
  WHATSAPP_ACCOUNT_BINDINGS_QUERY,
  WHATSAPP_CONNECTOR_STATUS_QUERY,
  WHATSAPP_PROXIES_QUERY,
} from "../../../api/shops-queries.js";
import { AffiliateEmailAccountPanel } from "../../../components/affiliate-team/AffiliateEmailAccountPanel.js";
import { AffiliateWhatsAppAccountPanel } from "../../../components/affiliate-team/AffiliateWhatsAppAccountPanel.js";

const toastMock = vi.hoisted(() => ({
  showToast: vi.fn(),
}));

const eventBusMock = vi.hoisted(() => ({
  subscribe: vi.fn(),
}));

vi.mock("react-i18next", async () => {
  // Keys without an inline default resolve from the real English resources, so a
  // missing locale key fails here instead of rendering the raw key.
  const { LANGUAGE_RESOURCES } = await import("../../../i18n/languages.js");
  const english: unknown = LANGUAGE_RESOURCES.en.translation;
  const lookup = (key: string) =>
    key
      .split(".")
      .reduce<unknown>(
        (node, segment) =>
          node && typeof node === "object" ? (node as Record<string, unknown>)[segment] : undefined,
        english,
      );
  return {
    useTranslation: () => ({
      i18n: { language: "en" },
      t: (key: string, options?: { defaultValue?: string }) => {
        const resolved = lookup(key);
        return options?.defaultValue ?? (typeof resolved === "string" ? resolved : key);
      },
    }),
  };
});

vi.mock("../../../components/Toast.js", () => ({
  useToast: () => toastMock,
}));

vi.mock("../../../host/index.js", () => ({
  getHost: () => ({ events: eventBusMock }),
}));

vi.mock("@apollo/client/react", async () => {
  const actual =
    await vi.importActual<typeof import("@apollo/client/react")>("@apollo/client/react");
  return {
    ...actual,
    useMutation: vi.fn(),
    useQuery: vi.fn(),
  };
});

const mutationSpy = vi.fn();
const refetchSpy = vi.fn();

function mockMutationHooks() {
  vi.mocked(useMutation).mockImplementation(
    () => [mutationSpy, { loading: false, called: false, reset: vi.fn() }] as never,
  );
}

function renderWhatsAppPanel(
  status: Partial<WhatsAppConnectorStatus>,
  props: ComponentProps<typeof AffiliateWhatsAppAccountPanel> = {},
) {
  vi.mocked(useQuery).mockImplementation((query) => {
    if (query === WHATSAPP_ACCOUNT_BINDINGS_QUERY) {
      return {
        data: {
          whatsAppAccountBindings: [
            {
              id: "wa-1",
              displayName: "Seller WhatsApp",
              evolutionInstanceName: "wa_instance_1",
              lastError: null,
              phoneNumber: "15551234567",
              status: GQL.WhatsAppAccountStatus.PendingQr,
            },
          ],
        },
        loading: false,
        refetch: refetchSpy,
      } as never;
    }
    if (query === WHATSAPP_PROXIES_QUERY) {
      return {
        data: { whatsAppProxies: [] },
        loading: false,
        refetch: refetchSpy,
      } as never;
    }
    if (query === WHATSAPP_CONNECTOR_STATUS_QUERY) {
      return {
        data: {
          whatsAppConnectorStatus: {
            configured: true,
            reachable: true,
            ready: true,
            httpStatus: 200,
            licenseRequired: false,
            message: null,
            accountCounts: [],
            proxyCounts: [],
            ...status,
          },
        },
        loading: false,
        refetch: refetchSpy,
      } as never;
    }
    throw new Error("Unexpected WhatsApp query");
  });
  return render(<AffiliateWhatsAppAccountPanel {...props} />);
}

function renderEmailPanel(status: Partial<MicrosoftGraphConnectorStatus>) {
  vi.mocked(useQuery).mockImplementation((query) => {
    if (query === EMAIL_ACCOUNT_BINDINGS_QUERY) {
      return {
        data: { emailAccountBindings: [] },
        loading: false,
        refetch: refetchSpy,
      } as never;
    }
    if (query === MICROSOFT_GRAPH_CONNECTOR_STATUS_QUERY) {
      return {
        data: {
          microsoftGraphConnectorStatus: {
            configured: true,
            oauthConfigured: true,
            webhookConfigured: true,
            ready: true,
            message: null,
            accountCounts: [],
            subscriptionCounts: [],
            ...status,
          },
        },
        loading: false,
        refetch: refetchSpy,
      } as never;
    }
    throw new Error("Unexpected email query");
  });
  return render(<AffiliateEmailAccountPanel />);
}

beforeEach(() => {
  mutationSpy.mockReset();
  refetchSpy.mockReset();
  eventBusMock.subscribe.mockReset();
  eventBusMock.subscribe.mockReturnValue(vi.fn());
  toastMock.showToast.mockReset();
  vi.mocked(useQuery).mockReset();
  vi.mocked(useMutation).mockReset();
  mockMutationHooks();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("affiliate outreach connector onboarding gates", () => {
  it("disables WhatsApp QR onboarding while Evolution is not ready", () => {
    renderWhatsAppPanel({
      ready: false,
      licenseRequired: true,
      message: "LICENSE_REQUIRED",
    });

    const connectButton = screen.getByRole("button", { name: "Connect WhatsApp" });
    expect((connectButton as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(connectButton);
    expect(mutationSpy).not.toHaveBeenCalled();

    const qrButton = screen.getByRole("button", { name: "QR" });
    expect((qrButton as HTMLButtonElement).disabled).toBe(true);
  });

  it("enables WhatsApp QR onboarding after Evolution is ready", () => {
    renderWhatsAppPanel({ ready: true });

    expect(
      (screen.getByRole("button", { name: "Connect WhatsApp" }) as HTMLButtonElement).disabled,
    ).toBe(false);
    expect((screen.getByRole("button", { name: "QR" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("opens a focused QR reconnect flow for an existing binding", async () => {
    mutationSpy.mockResolvedValue({
      data: {
        startWhatsAppQrOnboarding: {
          binding: { id: "wa-1", status: GQL.WhatsAppAccountStatus.PendingQr },
          qrBase64: "data:image/png;base64,abc",
        },
      },
    });
    renderWhatsAppPanel(
      { ready: true },
      {
        reconnectBindingId: "wa-1",
        showAccountList: false,
      },
    );

    expect(screen.getByText("Reconnect this WhatsApp account")).toBeTruthy();
    await waitFor(() => {
      expect(mutationSpy).toHaveBeenCalledWith({ variables: { input: { bindingId: "wa-1" } } });
    });
    expect(await screen.findByAltText("WhatsApp login QR code")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Connect WhatsApp" })).toBeNull();
  });

  it("keeps the proxy pool out of the connect flow until it is opened", () => {
    renderWhatsAppPanel({ ready: true });

    expect(screen.queryByRole("button", { name: "Add proxy" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Manage proxy pool" }));

    expect(screen.getByRole("button", { name: "Add proxy" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Connect WhatsApp" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByRole("button", { name: "Connect WhatsApp" })).toBeTruthy();
  });

  it("refreshes WhatsApp accounts when the desktop reports QR connection completion", async () => {
    renderWhatsAppPanel({ ready: true });

    const handler = eventBusMock.subscribe.mock.calls.find(
      ([event]) => event === "affiliate-outreach-account-connected",
    )?.[1];
    expect(handler).toBeDefined();

    act(() => {
      handler?.({ channel: "WHATSAPP", accountId: "wa-1" });
    });

    expect(refetchSpy).toHaveBeenCalledTimes(2);
    await waitFor(() => {
      expect(toastMock.showToast).toHaveBeenCalledWith("WhatsApp account connected.", "success");
    });
  });

  it("disables Outlook OAuth onboarding while Microsoft Graph is not ready", () => {
    renderEmailPanel({
      ready: false,
      oauthConfigured: true,
      webhookConfigured: false,
      message: "Microsoft Graph webhook settings are not configured.",
    });

    const connectButton = screen.getByRole("button", { name: "Connect Outlook" });
    expect((connectButton as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(connectButton);
    expect(mutationSpy).not.toHaveBeenCalled();
  });

  it("enables Outlook OAuth onboarding after Microsoft Graph is ready", () => {
    renderEmailPanel({ ready: true });

    expect(
      (screen.getByRole("button", { name: "Connect Outlook" }) as HTMLButtonElement).disabled,
    ).toBe(false);
  });

  it("refreshes Outlook accounts when the desktop reports OAuth completion", async () => {
    renderEmailPanel({ ready: true });

    const handler = eventBusMock.subscribe.mock.calls.find(
      ([event]) => event === "affiliate-outreach-account-connected",
    )?.[1];
    expect(handler).toBeDefined();

    act(() => {
      handler?.({ channel: "EMAIL", accountId: "email-1" });
    });

    expect(refetchSpy).toHaveBeenCalledTimes(2);
    await waitFor(() => {
      expect(toastMock.showToast).toHaveBeenCalledWith("Outlook mailbox connected.", "success");
    });
  });
});

type WhatsAppConnectorStatus = {
  configured: boolean;
  reachable: boolean;
  ready: boolean;
  httpStatus?: number | null;
  licenseRequired: boolean;
  message?: string | null;
  accountCounts: Array<{ status: GQL.WhatsAppAccountStatus; count: number }>;
  proxyCounts: Array<{ status: GQL.ProxyStatus; count: number }>;
};

type MicrosoftGraphConnectorStatus = {
  configured: boolean;
  oauthConfigured: boolean;
  webhookConfigured: boolean;
  ready: boolean;
  message?: string | null;
  accountCounts: Array<{ status: GQL.EmailAccountStatus; count: number }>;
  subscriptionCounts: Array<{ health: GQL.MicrosoftGraphSubscriptionHealth; count: number }>;
};
