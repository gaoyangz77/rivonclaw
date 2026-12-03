import { describe, it, expect, vi, beforeEach } from "vitest";
import { DESKTOP_VERSION_HEADER, type GQL } from "@rivonclaw/core";
import { SecretStoreAccessError, type SecretStore } from "@rivonclaw/secrets";
import { AuthSessionManager, GraphqlRequestError } from "../session.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeSecretStore(): SecretStore {
  const store = new Map<string, string>();
  return {
    get: vi.fn(async (key: string) => store.get(key)),
    set: vi.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    delete: vi.fn(async (key: string) => {
      store.delete(key);
    }),
  } as unknown as SecretStore;
}

const mockUser: GQL.MeResponse = {
  userId: "u1",
  email: "test@example.com",
  name: "Test",
  createdAt: "2025-01-01T00:00:00Z",
  enrolledModules: ["GLOBAL_ECOMMERCE_SELLER"],
  entitlementKeys: [],
  accountId: "u1",
  isOwner: true,
  permissionScopes: [],
  defaultRunProfileId: "SHOP_OPERATIONS",
};

describe("AuthSessionManager secure storage", () => {
  it("keeps desktop startup alive while exposing an unavailable keychain", async () => {
    const secretStore = makeSecretStore();
    secretStore.get = vi.fn(async () => {
      throw new SecretStoreAccessError("get", "auth.accessToken");
    });
    const manager = new AuthSessionManager(secretStore, "en", vi.fn() as unknown as typeof fetch, "9.9.9");

    await expect(manager.loadFromKeychain()).resolves.toBeUndefined();
    expect(manager.getAccessToken()).toBeNull();
    expect(manager.isSecureStorageAvailable()).toBe(false);
  });

  it("marks secure storage healthy after tokens are persisted", async () => {
    const secretStore = makeSecretStore();
    const manager = new AuthSessionManager(secretStore, "en", vi.fn() as unknown as typeof fetch, "9.9.9");

    await manager.storeTokens("access", "refresh");
    expect(manager.isSecureStorageAvailable()).toBe(true);
    expect(vi.mocked(secretStore.set).mock.calls).toEqual([
      ["auth.refreshToken", "refresh"],
      ["auth.accessToken", "access"],
    ]);
  });

  it("emits credentials changes once per actual token change and supports unsubscribe", async () => {
    const secretStore = makeSecretStore();
    const manager = new AuthSessionManager(secretStore, "en", vi.fn() as unknown as typeof fetch, "9.9.9");
    const listener = vi.fn();
    const unsubscribe = manager.onCredentialsChanged(listener);

    await manager.storeTokens("access-1", "refresh-1");
    await manager.storeTokens("access-1", "refresh-1");
    await manager.storeTokens("access-2", "refresh-2");

    expect(listener.mock.calls).toEqual([
      [{ state: "available", reason: "sign_in" }],
      [{ state: "available", reason: "sign_in" }],
    ]);

    unsubscribe();
    await manager.clearTokens();
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("emits cleared before secure storage deletion failures", async () => {
    const secretStore = makeSecretStore();
    const manager = new AuthSessionManager(secretStore, "en", vi.fn() as unknown as typeof fetch, "9.9.9");
    await manager.storeTokens("access", "refresh");
    const listener = vi.fn();
    manager.onCredentialsChanged(listener);
    vi.mocked(secretStore.delete).mockRejectedValueOnce(
      new SecretStoreAccessError("delete", "auth.accessToken"),
    );

    await expect(manager.clearTokens()).rejects.toBeInstanceOf(SecretStoreAccessError);

    expect(manager.getAccessToken()).toBeNull();
    expect(listener).toHaveBeenCalledWith({ state: "cleared", reason: "sign_out" });
  });

  it("does not let credential listener failures interrupt token storage", async () => {
    const secretStore = makeSecretStore();
    const manager = new AuthSessionManager(secretStore, "en", vi.fn() as unknown as typeof fetch, "9.9.9");
    manager.onCredentialsChanged(async () => {
      throw new Error("listener failed");
    });

    await expect(manager.storeTokens("access", "refresh")).resolves.toBeUndefined();

    expect(manager.getAccessToken()).toBe("access");
    expect(secretStore.set).toHaveBeenCalledWith("auth.accessToken", "access");
  });
});

// ---------------------------------------------------------------------------
// Tests: loginWithCredentials
// ---------------------------------------------------------------------------

describe("AuthSessionManager.loginWithCredentials", () => {
  let secretStore: SecretStore;
  let fetchFn: ReturnType<typeof vi.fn>;
  let manager: AuthSessionManager;

  beforeEach(() => {
    secretStore = makeSecretStore();
    fetchFn = vi.fn();
    manager = new AuthSessionManager(secretStore, "en", fetchFn as unknown as typeof fetch, "9.9.9");
  });

  it("calls graphqlFetch with the correct mutation, stores tokens, and returns user", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        data: {
          login: {
            accessToken: "at-new",
            refreshToken: "rt-new",
            user: mockUser,
          },
        },
      }),
    });

    const result = await manager.loginWithCredentials({
      email: "test@example.com",
      password: "password123",
    });

    expect(result).toEqual(mockUser);

    // Verify tokens were stored
    expect(secretStore.set).toHaveBeenCalledWith("auth.accessToken", "at-new");
    expect(secretStore.set).toHaveBeenCalledWith("auth.refreshToken", "rt-new");

    // Verify the access token is now available
    expect(manager.getAccessToken()).toBe("at-new");

    // Verify the cached user is set
    expect(manager.getCachedUser()).toEqual(mockUser);
    expect(fetchFn).toHaveBeenCalledTimes(1);

    // Verify graphqlFetch was called with a login mutation
    const callBody = JSON.parse(fetchFn.mock.calls[0][1].body);
    expect(callBody.query).toContain("login(input: $input)");
    expect(callBody.variables).toEqual({
      input: { email: "test@example.com", password: "password123" },
    });
  });

  it("throws on auth error", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        errors: [{ message: "Invalid credentials" }],
      }),
    });

    await expect(
      manager.loginWithCredentials({ email: "bad@test.com", password: "wrong" }),
    ).rejects.toThrow("Invalid credentials");

    // Tokens should not have been stored
    expect(manager.getAccessToken()).toBeNull();
  });
});

describe("AuthSessionManager Google sign-in", () => {
  it("preserves GraphQL error codes needed for existing-account linking", async () => {
    const manager = new AuthSessionManager(
      makeSecretStore(),
      "en",
      vi.fn().mockResolvedValue({
        status: 200,
        json: async () => ({
          errors: [
            {
              message: "Link required",
              extensions: { code: "GOOGLE_ACCOUNT_LINK_REQUIRED", email: "a@example.com" },
            },
          ],
        }),
      }) as unknown as typeof fetch,
      "9.9.9",
    );

    await expect(
      manager.loginWithGoogle({
        idToken: "google-id-token",
        nonce: "nonce",
      }),
    ).rejects.toEqual(
      expect.objectContaining({
        name: "GraphqlRequestError",
        code: "GOOGLE_ACCOUNT_LINK_REQUIRED",
        extensions: { code: "GOOGLE_ACCOUNT_LINK_REQUIRED", email: "a@example.com" },
      }),
    );
    await expect(
      manager.loginWithGoogle({
        idToken: "google-id-token",
        nonce: "nonce",
      }),
    ).rejects.toBeInstanceOf(GraphqlRequestError);
  });

  it("stores only the TK Copilot token pair returned by googleLogin", async () => {
    const secretStore = makeSecretStore();
    const fetchFn = vi.fn().mockResolvedValue({
      status: 200,
      json: async () => ({
        data: {
          googleLogin: {
            accessToken: "tk-access",
            refreshToken: "tk-refresh",
            user: mockUser,
          },
        },
      }),
    });
    const manager = new AuthSessionManager(secretStore, "en", fetchFn as unknown as typeof fetch, "9.9.9");

    await expect(
      manager.loginWithGoogle({
        idToken: "google-id-token",
        nonce: "desktop-nonce",
      }),
    ).resolves.toEqual(mockUser);
    expect(secretStore.set).toHaveBeenCalledWith("auth.accessToken", "tk-access");
    expect(secretStore.set).toHaveBeenCalledWith("auth.refreshToken", "tk-refresh");
    expect(secretStore.set).not.toHaveBeenCalledWith(expect.any(String), "google-id-token");
  });
});

// ---------------------------------------------------------------------------
// Tests: registerWithCredentials
// ---------------------------------------------------------------------------

describe("AuthSessionManager.registerWithCredentials", () => {
  let secretStore: SecretStore;
  let fetchFn: ReturnType<typeof vi.fn>;
  let manager: AuthSessionManager;

  beforeEach(() => {
    secretStore = makeSecretStore();
    fetchFn = vi.fn();
    manager = new AuthSessionManager(secretStore, "en", fetchFn as unknown as typeof fetch, "9.9.9");
  });

  it("calls graphqlFetch with the correct mutation, stores tokens, and returns user", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        data: {
          register: {
            accessToken: "at-reg",
            refreshToken: "rt-reg",
            user: mockUser,
          },
        },
      }),
    });

    const result = await manager.registerWithCredentials({
      email: "new@example.com",
      password: "securepass",
      name: "New User",
    });

    expect(result).toEqual(mockUser);
    expect(fetchFn).toHaveBeenCalledTimes(1);

    // Verify tokens were stored
    expect(secretStore.set).toHaveBeenCalledWith("auth.accessToken", "at-reg");
    expect(secretStore.set).toHaveBeenCalledWith("auth.refreshToken", "rt-reg");

    // Verify graphqlFetch was called with a register mutation
    const callBody = JSON.parse(fetchFn.mock.calls[0][1].body);
    expect(callBody.query).toContain("register(input: $input)");
    expect(callBody.variables).toEqual({
      input: { email: "new@example.com", password: "securepass", name: "New User" },
    });
  });

  it("throws on registration error", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        errors: [{ message: "Email already exists" }],
      }),
    });

    await expect(
      manager.registerWithCredentials({ email: "dup@test.com", password: "pass" }),
    ).rejects.toThrow("Email already exists");
  });
});

// ---------------------------------------------------------------------------
// Tests: requestCaptcha
// ---------------------------------------------------------------------------

describe("AuthSessionManager.requestCaptcha", () => {
  let secretStore: SecretStore;
  let fetchFn: ReturnType<typeof vi.fn>;
  let manager: AuthSessionManager;

  beforeEach(() => {
    secretStore = makeSecretStore();
    fetchFn = vi.fn();
    manager = new AuthSessionManager(secretStore, "en", fetchFn as unknown as typeof fetch, "9.9.9");
  });

  it("returns captcha data from the cloud", async () => {
    const captchaData = { token: "cap-tok", svg: "<svg>...</svg>" };
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        data: { requestCaptcha: captchaData },
      }),
    });

    const result = await manager.requestCaptcha();

    expect(result).toEqual(captchaData);

    const callBody = JSON.parse(fetchFn.mock.calls[0][1].body);
    expect(callBody.query).toContain("requestCaptcha");
    expect(callBody.variables).toBeUndefined();
  });

  it("passes deterministic captcha request token to the cloud", async () => {
    const captchaData = { token: "backend-cap-tok", svg: "<svg>0000</svg>" };
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        data: { requestCaptcha: captchaData },
      }),
    });

    const result = await manager.requestCaptcha({ deterministicToken: "request-token" });

    expect(result).toEqual(captchaData);

    const callBody = JSON.parse(fetchFn.mock.calls[0][1].body);
    expect(callBody.query).toContain("requestCaptcha");
    expect(callBody.variables).toEqual({ deterministicToken: "request-token" });
  });

  it("throws on captcha request failure", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        errors: [{ message: "Rate limited" }],
      }),
    });

    await expect(manager.requestCaptcha()).rejects.toThrow("Rate limited");
  });
});

describe("AuthSessionManager.refresh", () => {
  let secretStore: SecretStore;
  let fetchFn: ReturnType<typeof vi.fn>;
  let manager: AuthSessionManager;

  beforeEach(async () => {
    secretStore = makeSecretStore();
    fetchFn = vi.fn();
    manager = new AuthSessionManager(secretStore, "en", fetchFn as unknown as typeof fetch, "9.9.9");
    await manager.storeTokens("stale-at", "stale-rt");
  });

  it("keeps stored tokens by default when refresh sees a different JWT signature", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        errors: [{ message: "invalid signature" }],
      }),
    });

    await expect(manager.refresh()).rejects.toThrow("invalid signature");

    expect(manager.getAccessToken()).toBe("stale-at");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.accessToken");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.refreshToken");
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("does not clear stored tokens for a JWT signature error even when clearing is requested", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        errors: [{ message: "invalid signature" }],
      }),
    });

    await expect(manager.refresh({ clearOnInvalid: true })).rejects.toThrow("invalid signature");

    expect(manager.getAccessToken()).toBe("stale-at");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.accessToken");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.refreshToken");
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("does not clear stored tokens for generic auth errors even when clearing is requested", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 401,
      json: async () => ({
        errors: [{ message: "Authentication required" }],
      }),
    });

    await expect(manager.refresh({ clearOnInvalid: true })).rejects.toThrow(
      "Authentication required",
    );

    expect(manager.getAccessToken()).toBe("stale-at");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.accessToken");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.refreshToken");
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("clears stored tokens when the backend rejects the refresh token", async () => {
    const credentialsChanged = vi.fn();
    manager.onCredentialsChanged(credentialsChanged);
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        errors: [{ message: "Refresh token revoked or invalid" }],
      }),
    });

    await expect(manager.refresh()).rejects.toThrow("Refresh token revoked or invalid");

    expect(credentialsChanged.mock.calls).toEqual([
      [{ state: "cleared", reason: "refresh_rejected" }],
    ]);
    expect(manager.getAccessToken()).toBeNull();
    expect(manager.getCachedUser()).toBeNull();
    expect(secretStore.delete).toHaveBeenCalledWith("auth.accessToken");
    expect(secretStore.delete).toHaveBeenCalledWith("auth.refreshToken");
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it("clears stored tokens for the typed refresh-token revocation code", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        errors: [
          {
            message: "invalid signature",
            extensions: { code: "REFRESH_TOKEN_REVOKED" },
          },
        ],
      }),
    });

    await expect(manager.refresh()).rejects.toThrow("invalid signature");

    expect(manager.getAccessToken()).toBeNull();
    expect(secretStore.delete).toHaveBeenCalledWith("auth.accessToken");
    expect(secretStore.delete).toHaveBeenCalledWith("auth.refreshToken");
  });

  it("preserves a newer token persisted while an older refresh request was in flight", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => {
        await secretStore.set("auth.refreshToken", "newer-rt");
        await secretStore.set("auth.accessToken", "newer-at");
        return { errors: [{ message: "Refresh token revoked or invalid" }] };
      },
    });

    await expect(manager.refresh()).rejects.toThrow("Refresh token revoked or invalid");

    expect(manager.getAccessToken()).toBe("newer-at");
    expect(secretStore.delete).not.toHaveBeenCalled();
  });

  it("does not clear tokens for an imprecise refresh-token error", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        errors: [{ message: "Refresh token temporarily unavailable" }],
      }),
    });

    await expect(manager.refresh()).rejects.toThrow("Refresh token temporarily unavailable");

    expect(manager.getAccessToken()).toBe("stale-at");
    expect(secretStore.delete).not.toHaveBeenCalled();
  });

  it("keeps a successfully refreshed session in memory when secure storage is unavailable", async () => {
    const credentialsChanged = vi.fn();
    manager.onCredentialsChanged(credentialsChanged);
    vi.mocked(secretStore.set).mockImplementation(async (key) => {
      if (key === "auth.refreshToken") {
        throw new SecretStoreAccessError("set", key);
      }
    });
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        data: {
          refreshToken: {
            accessToken: "fresh-at",
            refreshToken: "fresh-rt",
            user: mockUser,
          },
        },
      }),
    });

    await expect(manager.refresh()).resolves.toBe("fresh-at");

    expect(manager.getAccessToken()).toBe("fresh-at");
    expect(manager.getCachedUser()).toEqual(mockUser);
    expect(manager.isSecureStorageAvailable()).toBe(false);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(credentialsChanged).toHaveBeenCalledTimes(1);
    // Subscribers keep sockets authenticated as the same session across a
    // refresh; this reason is what lets them tell it from a new sign-in.
    expect(credentialsChanged).toHaveBeenCalledWith({ state: "available", reason: "refresh" });
  });

  it("does not clear stored tokens when background GraphQL auto-refresh sees an invalid JWT", async () => {
    fetchFn
      .mockResolvedValueOnce({
        status: 200,
        json: async () => ({
          errors: [{ message: "Authentication required" }],
        }),
      })
      .mockResolvedValueOnce({
        status: 200,
        json: async () => ({
          errors: [{ message: "invalid signature" }],
        }),
      });

    await expect(manager.graphqlFetch("query CreateCsSession { shops { id } }")).rejects.toThrow(
      "invalid signature",
    );

    expect(manager.getAccessToken()).toBe("stale-at");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.accessToken");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.refreshToken");
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it("does not clear stored tokens when GraphQL explicitly requests clearing for a JWT signature mismatch", async () => {
    fetchFn
      .mockResolvedValueOnce({
        status: 200,
        json: async () => ({
          errors: [{ message: "Authentication required" }],
        }),
      })
      .mockResolvedValueOnce({
        status: 200,
        json: async () => ({
          errors: [{ message: "invalid signature" }],
        }),
      });

    await expect(
      manager.graphqlFetch("query ValidateMe { me { userId } }", undefined, {
        clearOnInvalidRefresh: true,
      }),
    ).rejects.toThrow("invalid signature");

    expect(manager.getAccessToken()).toBe("stale-at");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.accessToken");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.refreshToken");
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it("does not recursively refresh when the refresh mutation returns 401", async () => {
    fetchFn.mockResolvedValueOnce({
      status: 401,
      json: async () => ({
        errors: [{ message: "Authentication required" }],
      }),
    });

    await expect(manager.refresh()).rejects.toThrow("Authentication required");

    expect(manager.getAccessToken()).toBe("stale-at");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.accessToken");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.refreshToken");
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it("keeps the cached auth session when validate sees a generic auth failure", async () => {
    await manager.storeTokens("validate-at", "validate-rt");
    manager.setCachedUser(mockUser);

    fetchFn
      .mockResolvedValueOnce({
        status: 200,
        json: async () => ({
          errors: [{ message: "Authentication required" }],
        }),
      })
      .mockResolvedValueOnce({
        status: 401,
        json: async () => ({
          errors: [{ message: "Authentication required" }],
        }),
      });

    await expect(manager.validate()).resolves.toBeNull();

    expect(manager.getAccessToken()).toBe("validate-at");
    expect(manager.getCachedUser()).toEqual(mockUser);
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.accessToken");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.refreshToken");
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it("keeps the cached auth session when validate sees an illegal JWT signature", async () => {
    await manager.storeTokens("validate-at", "validate-rt");
    manager.setCachedUser(mockUser);

    fetchFn
      .mockResolvedValueOnce({
        status: 200,
        json: async () => ({
          errors: [{ message: "Authentication required" }],
        }),
      })
      .mockResolvedValueOnce({
        status: 200,
        json: async () => ({
          errors: [{ message: "invalid signature" }],
        }),
      });

    await expect(manager.validate()).resolves.toBeNull();

    expect(manager.getAccessToken()).toBe("validate-at");
    expect(manager.getCachedUser()).toEqual(mockUser);
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.accessToken");
    expect(secretStore.delete).not.toHaveBeenCalledWith("auth.refreshToken");
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });
});

describe("temporary member login", () => {
  const memberUser = {
    ...mockUser,
    userId: "bd-1",
    name: "Assigned BD",
    email: "bd@example.com",
    isOwner: false,
  };
  const response = (data: unknown) => ({ status: 200, json: async () => ({ data }) });
  async function fixture() {
    const secrets = makeSecretStore(),
      fetchFn = vi.fn();
    const session = new AuthSessionManager(secrets, "en", fetchFn, "9.9.9");
    await session.storeTokens("owner-at", "owner-rt");
    session.setCachedUser(mockUser);
    fetchFn.mockResolvedValueOnce(
      response({
        loginAsAccountMember: { accessToken: "bd-at", refreshToken: "bd-rt", user: memberUser },
      }),
    );
    return { secrets, fetchFn, session };
  }
  it("keeps owner credentials in Keychain across member login, rotation and return", async () => {
    const { secrets, fetchFn, session } = await fixture();
    await session.loginAsMember("bd-1");
    expect(session.getCachedUser()?.isOwner).toBe(false);
    expect(session.getAccountSwitchState()).toEqual({
      ownerLabel: "Test",
      memberLabel: "Assigned BD",
    });
    fetchFn.mockResolvedValueOnce(
      response({
        refreshToken: { accessToken: "bd-at-2", refreshToken: "bd-rt-2", user: memberUser },
      }),
    );
    await session.refresh();
    expect(await secrets.get("auth.refreshToken")).toBe("owner-rt");
    expect(await secrets.get("auth.accessToken")).toBe("owner-at");
    fetchFn.mockResolvedValueOnce(response({ logout: true }));
    await session.returnToOwner();
    expect(session.getAccessToken()).toBe("owner-at");
    expect(session.getCachedUser()?.isOwner).toBe(true);
    expect(session.getAccountSwitchState()).toBeNull();
    expect(JSON.parse(fetchFn.mock.calls.at(-1)![1].body).variables.refreshToken).toBe("bd-rt-2");
    const restarted = new AuthSessionManager(secrets, "en", vi.fn(), "9.9.9");
    await restarted.loadFromKeychain();
    expect(restarted.getAccessToken()).toBe("owner-at");
  });
  it("rejects nested/member switches and preserves owner tokens when the backend rejects a target", async () => {
    const { session, fetchFn } = await fixture();
    await session.loginAsMember("bd-1");
    await expect(session.loginAsMember("bd-2")).rejects.toThrow("already active");
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });
  it("discards in-flight owner responses after switching identity", async () => {
    const { session, fetchFn } = await fixture();
    let finish!: (value: unknown) => void;
    fetchFn.mockReset();
    fetchFn.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const old = session.graphqlFetch("query OldOwnerData { me { userId } }");
    const observed = old.catch((error) => error);
    fetchFn.mockResolvedValueOnce(
      response({
        loginAsAccountMember: { accessToken: "bd-at", refreshToken: "bd-rt", user: memberUser },
      }),
    );
    await session.loginAsMember("bd-1");
    finish(response({ me: mockUser }));
    expect(await observed).toMatchObject({ code: "SESSION_CHANGED" });
  });
  it("keeps the owner return path when a delegated refresh is revoked", async () => {
    const { session, fetchFn, secrets } = await fixture();
    await session.loginAsMember("bd-1");
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        errors: [{ message: "revoked", extensions: { code: "REFRESH_TOKEN_REVOKED" } }],
      }),
    });
    await expect(session.refresh()).rejects.toThrow("revoked");
    expect(session.getAccessToken()).toBeNull();
    expect(session.getAccountSwitchState()).not.toBeNull();
    expect(await secrets.get("auth.refreshToken")).toBe("owner-rt");
    await session.returnToOwner();
    expect(session.getAccessToken()).toBe("owner-at");
  });
  it("signing out clears both delegated state and the owner's saved session", async () => {
    const { session, secrets, fetchFn } = await fixture();
    await session.loginAsMember("bd-1");
    fetchFn.mockResolvedValueOnce(response({ logout: true }));
    await session.logout();
    expect(session.getAccountSwitchState()).toBeNull();
    expect(await secrets.get("auth.refreshToken")).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// Tests: Desktop version header (ADR-134 hard cutover)
// ---------------------------------------------------------------------------

describe("AuthSessionManager Desktop version header", () => {
  function setup() {
    const fetchFn = vi.fn();
    const manager = new AuthSessionManager(
      makeSecretStore(),
      "en",
      fetchFn as unknown as typeof fetch,
      "9.9.9",
      true,
    );
    return { fetchFn, manager };
  }
  const headersOf = (fetchFn: ReturnType<typeof vi.fn>, call: number) =>
    fetchFn.mock.calls[call][1].headers as Record<string, string>;

  it("is named X-Rivonclaw-Desktop-Version", () => {
    expect(DESKTOP_VERSION_HEADER).toBe("X-Rivonclaw-Desktop-Version");
  });

  it("travels on sign-in, which has no session yet", async () => {
    const { fetchFn, manager } = setup();
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        data: { login: { accessToken: "at", refreshToken: "rt", user: mockUser } },
      }),
    });
    await manager.loginWithCredentials({ email: "a@b.c", password: "pw" });
    expect(headersOf(fetchFn, 0)).toMatchObject({ [DESKTOP_VERSION_HEADER]: "9.9.9" });
    expect(headersOf(fetchFn, 0).Authorization).toBeUndefined();
  });

  it("travels on token refresh", async () => {
    const { fetchFn, manager } = setup();
    await manager.storeTokens("old-access", "old-refresh");
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        data: { refreshToken: { accessToken: "new-access", refreshToken: "new-refresh", user: mockUser } },
      }),
    });
    await manager.refresh();
    expect(headersOf(fetchFn, 0)).toMatchObject({ [DESKTOP_VERSION_HEADER]: "9.9.9" });
  });

  it("travels on every ordinary request, including the retry after a refresh", async () => {
    const { fetchFn, manager } = setup();
    await manager.storeTokens("old-access", "old-refresh");
    fetchFn
      .mockResolvedValueOnce({ status: 401, json: async () => ({}) })
      .mockResolvedValueOnce({
        status: 200,
        json: async () => ({
          data: { refreshToken: { accessToken: "new-access", refreshToken: "new-refresh", user: mockUser } },
        }),
      })
      .mockResolvedValueOnce({ status: 200, json: async () => ({ data: { me: { userId: "u1" } } }) });
    await manager.graphqlFetch("{ me { userId } }");
    expect(fetchFn).toHaveBeenCalledTimes(3);
    for (let call = 0; call < 3; call++) {
      expect(headersOf(fetchFn, call)).toMatchObject({ [DESKTOP_VERSION_HEADER]: "9.9.9" });
    }
  });

  it("travels on a request to another URL, such as the closeout endpoint", async () => {
    const { fetchFn, manager } = setup();
    fetchFn.mockResolvedValueOnce({ status: 200, json: async () => ({ data: { ok: true } }) });
    await manager.graphqlFetch("{ ok }", undefined, { url: "https://api.example/graphql/desktop-closeout" });
    expect(fetchFn.mock.calls[0][0]).toBe("https://api.example/graphql/desktop-closeout");
    expect(headersOf(fetchFn, 0)).toMatchObject({ [DESKTOP_VERSION_HEADER]: "9.9.9" });
  });

  it("is absent on a normal (non-closeout) build, so the backend gate never mistakes it for a closeout Desktop", async () => {
    const fetchFn = vi.fn();
    const manager = new AuthSessionManager(
      makeSecretStore(),
      "en",
      fetchFn as unknown as typeof fetch,
      "9.9.9",
      false,
    );
    expect(manager.backendRequestHeaders()).toEqual({});
    fetchFn.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        data: { login: { accessToken: "at", refreshToken: "rt", user: mockUser } },
      }),
    });
    await manager.loginWithCredentials({ email: "a@b.c", password: "pw" });
    expect(headersOf(fetchFn, 0)[DESKTOP_VERSION_HEADER]).toBeUndefined();
  });
});
