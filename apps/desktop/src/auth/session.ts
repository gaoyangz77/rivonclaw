import { SecretStoreAccessError, type SecretStore } from "@rivonclaw/secrets";
import { getGraphqlUrl, GQL } from "@rivonclaw/core";
import { DESKTOP_CLOSEOUT_BUILD, desktopVersionHeaders } from "../closeout/service-policy.js";
import { createLogger } from "@rivonclaw/logger";
import {
  REFRESH_TOKEN_MUTATION,
  ME_QUERY,
  LOGOUT_MUTATION,
  LOGIN_MUTATION,
  LOGIN_AS_MEMBER_MUTATION,
  REGISTER_MUTATION,
  REQUEST_CAPTCHA_MUTATION,
  DESKTOP_GOOGLE_AUTH_CONFIG_QUERY,
  EXCHANGE_DESKTOP_GOOGLE_CODE_MUTATION,
  GOOGLE_LOGIN_MUTATION,
} from "../cloud/auth-queries.js";
import type { MarketingAttribution } from "../attribution/marketing-attribution.js";

const log = createLogger("auth-session");

const ACCESS_TOKEN_KEY = "auth.accessToken";
const REFRESH_TOKEN_KEY = "auth.refreshToken";
export type UserChangedListener = (user: GQL.MeResponse | null) => void | Promise<void>;
/**
 * Why the stored credentials changed. Consumers holding a connection that was
 * authenticated with the previous token use this to tell a routine rotation of
 * the same session from a different session.
 */
export type CredentialsChangeReason =
  /** Tokens from a new sign-in: login, register, Google or browser login, or a token handoff. */
  | "sign_in"
  /** The same session rotated its tokens through the refresh-token exchange. */
  | "refresh"
  /** The user signed out. */
  | "sign_out"
  /** The backend rejected the refresh token, which ends the session. */
  | "refresh_rejected";
export type CredentialsChangedEvent = {
  state: "available" | "cleared";
  reason: CredentialsChangeReason;
};
export type CredentialsChangedListener = (event: CredentialsChangedEvent) => void | Promise<void>;

interface RefreshOptions {
  clearOnInvalid?: boolean;
}

interface GraphqlFetchOptions {
  autoRefresh?: boolean;
  includeAccessToken?: boolean;
  clearOnInvalidRefresh?: boolean;
  /** Send to this URL instead of the normal GraphQL endpoint (same auth, same 401 refresh). */
  url?: string;
}

export interface GraphqlResponseEnvelope<T> {
  data?: T | null;
  errors?: Array<{ message: string; extensions?: Record<string, unknown> }>;
  extensions?: Record<string, unknown>;
}

export class GraphqlRequestError extends Error {
  /**
   * @param extensions The backend's `extensions` on the error that carried
   * `code`, kept whole so the cloud proxy can hand the Panel the classified
   * error's detail (for example TikTok's own code and message) and not just its
   * code.
   */
  constructor(
    message: string,
    readonly code?: string,
    readonly extensions?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "GraphqlRequestError";
  }
}

export interface DesktopGoogleAuthConfig {
  enabled: boolean;
  clientId?: string | null;
}

export interface GoogleLoginRequest {
  idToken: string;
  nonce?: string;
  link?: {
    password: string;
    captchaToken: string;
    captchaAnswer: string;
  };
  inviteCode?: string | null;
  attribution?: MarketingAttribution;
}

function isRecoverableAuthErrorMessage(message: string): boolean {
  return /Not authenticated|Authentication required|Invalid token|Token expired|invalid signature|jwt malformed|jwt expired/i.test(
    message,
  );
}

function isSessionInvalidErrorMessage(message: string): boolean {
  return (
    /Not authenticated|Authentication required|Invalid token|Token expired|invalid signature|jwt malformed|jwt expired/i.test(
      message,
    ) || isTerminalRefreshErrorMessage(message)
  );
}

function isTerminalRefreshErrorMessage(message: string): boolean {
  return message.split(";").some((part) => part.trim() === "Refresh token revoked or invalid");
}

function isTerminalRefreshError(error: unknown): boolean {
  return (
    (error instanceof GraphqlRequestError && error.code === "REFRESH_TOKEN_REVOKED") ||
    isTerminalRefreshErrorMessage(getErrorMessage(error))
  );
}

class JwtIllegalError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JwtIllegalError";
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isJwtIllegalErrorMessage(message: string): boolean {
  return /invalid signature/i.test(message);
}

function isJwtIllegalError(error: unknown): error is JwtIllegalError {
  return error instanceof JwtIllegalError;
}

export class AuthSessionManager {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private cachedUser: GQL.MeResponse | null = null;
  private refreshPromise: Promise<string> | null = null;
  private userChangedListeners: UserChangedListener[] = [];
  private credentialsChangedListeners = new Set<CredentialsChangedListener>();
  private secureStorageAvailable = true;
  private sessionGeneration = 0;
  private memberSwitchPending = false;
  private ownerSession: {
    accessToken: string;
    refreshToken: string;
    user: GQL.MeResponse;
    memberUserId: string;
    memberLabel: string;
  } | null = null;

  getAccountSwitchState(): { ownerLabel: string; memberLabel: string } | null {
    return this.ownerSession
      ? {
          ownerLabel:
            this.ownerSession.user.name ||
            this.ownerSession.user.email ||
            this.ownerSession.user.phone ||
            "",
          memberLabel: this.ownerSession.memberLabel,
        }
      : null;
  }

  async loginAsMember(memberId: string): Promise<void> {
    if (this.memberSwitchPending || this.ownerSession)
      throw new Error("A temporary member login is already active");
    if (!this.cachedUser?.isOwner || !this.accessToken || !this.refreshToken)
      throw new Error("An account owner session is required");
    this.memberSwitchPending = true;
    try {
      if (this.refreshPromise) await this.refreshPromise;
      const result = await this.graphqlFetch<{ loginAsAccountMember: GQL.AuthPayload }>(
        LOGIN_AS_MEMBER_MUTATION,
        { memberId },
      );
      if (this.refreshPromise) await this.refreshPromise;
      const payload = result.loginAsAccountMember;
      if (
        payload.user.isOwner ||
        payload.user.userId !== memberId ||
        payload.user.accountId !== this.cachedUser!.userId
      )
        throw new Error("Invalid temporary member session");
      this.ownerSession = {
        accessToken: this.accessToken!,
        refreshToken: this.refreshToken!,
        user: this.cachedUser!,
        memberUserId: memberId,
        memberLabel: payload.user.name || payload.user.email || payload.user.phone || "",
      };
      this.sessionGeneration += 1;
      this.accessToken = payload.accessToken;
      this.refreshToken = payload.refreshToken;
      await this.emitCredentialsChanged({ state: "available", reason: "sign_in" });
      await this.setUser(payload.user);
    } finally {
      this.memberSwitchPending = false;
    }
  }

  async returnToOwner(): Promise<void> {
    if (this.memberSwitchPending) throw new Error("An account switch is already in progress");
    const owner = this.ownerSession;
    if (!owner) throw new Error("No temporary member login is active");
    this.memberSwitchPending = true;
    try {
      // Settle a previous member refresh before restoring the owner identity.
      if (this.refreshPromise) await Promise.allSettled([this.refreshPromise]);
      const memberRefreshToken = this.refreshToken;
      this.sessionGeneration += 1;
      this.ownerSession = null;
      this.accessToken = owner.accessToken;
      this.refreshToken = owner.refreshToken;
      await this.emitCredentialsChanged({ state: "available", reason: "sign_in" });
      await this.setUser(owner.user);
      if (memberRefreshToken) {
        try {
          await this.graphqlFetch(
            LOGOUT_MUTATION,
            { refreshToken: memberRefreshToken },
            { autoRefresh: false, includeAccessToken: false },
          );
        } catch (error) {
          log.warn("Could not revoke temporary member refresh token", {
            category: error instanceof Error ? error.name : "UnknownError",
          });
        }
      }
    } finally {
      this.memberSwitchPending = false;
    }
  }

  constructor(
    private secretStore: SecretStore,
    private locale: string,
    private fetchFn: (url: string | URL, init?: RequestInit) => Promise<Response>,
    /** Sent on every backend request; after the ADR-134 cutover the backend refuses a session without it. */
    readonly desktopVersion: string,
    /** Whether this is the ADR-134 closeout build; only then is the version header sent. */
    private readonly closeoutBuild: boolean = DESKTOP_CLOSEOUT_BUILD,
  ) {}

  /** Headers every request to the cloud backend carries, whether or not it is signed in. */
  backendRequestHeaders(): Record<string, string> {
    return desktopVersionHeaders(this.desktopVersion, this.closeoutBuild);
  }

  /**
   * Low-level cached-user listener.
   *
   * Desktop business side effects should use the app-level auth lifecycle
   * instead, so they run after bootstrap, ToolSpecs staging, and gateway
   * restart/reinit have settled.
   */
  onUserChanged(listener: UserChangedListener): void {
    this.userChangedListeners.push(listener);
  }

  onCredentialsChanged(listener: CredentialsChangedListener): () => void {
    this.credentialsChangedListeners.add(listener);
    return () => {
      this.credentialsChangedListeners.delete(listener);
    };
  }

  private async emitCredentialsChanged(event: CredentialsChangedEvent): Promise<void> {
    for (const listener of this.credentialsChangedListeners) {
      try {
        await listener(event);
      } catch (error) {
        log.warn("Credentials changed listener failed", {
          state: event.state,
          reason: event.reason,
          error: getErrorMessage(error),
        });
      }
    }
  }

  private async setUser(user: GQL.MeResponse | null): Promise<void> {
    this.cachedUser = user;
    for (const listener of this.userChangedListeners) {
      try {
        await listener(user);
      } catch {
        /* listener errors must not break auth flow */
      }
    }
  }

  /** Load tokens from keychain into memory. Call once at startup. */
  async loadFromKeychain(): Promise<void> {
    try {
      this.accessToken = (await this.secretStore.get(ACCESS_TOKEN_KEY)) ?? null;
      this.refreshToken = (await this.secretStore.get(REFRESH_TOKEN_KEY)) ?? null;
      this.secureStorageAvailable = true;
    } catch (error) {
      if (!(error instanceof SecretStoreAccessError)) throw error;
      this.accessToken = null;
      this.refreshToken = null;
      this.secureStorageAvailable = false;
      log.error("loadFromKeychain: secure storage unavailable");
    }
    log.info(
      `loadFromKeychain: access=${this.accessToken ? "found" : "missing"} refresh=${this.refreshToken ? "found" : "missing"}`,
    );
  }

  isSecureStorageAvailable(): boolean {
    return this.secureStorageAvailable;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  getCachedUser(): GQL.MeResponse | null {
    return this.cachedUser;
  }

  /** Set the cached user directly (e.g. from JWT fallback when validate() fails). */
  setCachedUser(user: GQL.MeResponse): void {
    this.cachedUser = user;
  }

  /**
   * @param options.reason `refresh` only from the refresh-token exchange; every
   * other caller is establishing a session and takes the default `sign_in`.
   */
  async storeTokens(
    accessToken: string,
    refreshToken: string,
    options?: { reason?: "sign_in" | "refresh" },
  ): Promise<void> {
    const reason = options?.reason ?? "sign_in";
    const changed = this.accessToken !== accessToken || this.refreshToken !== refreshToken;
    if (reason === "sign_in") {
      this.ownerSession = null;
      if (changed) this.sessionGeneration += 1;
    }
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    // A delegated member must never replace the owner's saved Keychain session.
    if (this.ownerSession) {
      if (changed) await this.emitCredentialsChanged({ state: "available", reason });
      return;
    }
    try {
      // A successful backend refresh revokes the previous refresh token. Persist
      // its replacement first so an access-token write failure cannot strand the
      // next process with a server-revoked refresh token.
      await this.secretStore.set(REFRESH_TOKEN_KEY, refreshToken);
      await this.secretStore.set(ACCESS_TOKEN_KEY, accessToken);
      this.secureStorageAvailable = true;
    } catch (error) {
      if (error instanceof SecretStoreAccessError) this.secureStorageAvailable = false;
      if (changed) await this.emitCredentialsChanged({ state: "available", reason });
      throw error;
    }
    if (changed) await this.emitCredentialsChanged({ state: "available", reason });
  }

  async clearTokens(): Promise<void> {
    this.ownerSession = null;
    this.sessionGeneration += 1;
    const hadCredentials = !!this.accessToken || !!this.refreshToken;
    this.accessToken = null;
    this.refreshToken = null;
    if (hadCredentials) await this.emitCredentialsChanged({ state: "cleared", reason: "sign_out" });
    await this.setUser(null);
    await this.secretStore.delete(ACCESS_TOKEN_KEY);
    await this.secretStore.delete(REFRESH_TOKEN_KEY);
  }

  /** Refresh the access token using the stored refresh token. Single-flight. */
  async refresh(options?: RefreshOptions): Promise<string> {
    // Kept for call-site compatibility; session invalidation is deliberately
    // controlled only by the backend's explicit refresh-token rejection.
    void options;
    if (this.refreshPromise) return this.refreshPromise;

    this.refreshPromise = this.doRefresh().finally(() => {
      this.refreshPromise = null;
    });
    return this.refreshPromise;
  }

  private async doRefresh(): Promise<string> {
    if (!this.refreshToken) {
      throw new Error("No refresh token available");
    }
    const attemptedRefreshToken = this.refreshToken;

    try {
      const result = await this.graphqlFetch<{
        refreshToken: { accessToken: string; refreshToken: string; user: GQL.MeResponse };
      }>(
        REFRESH_TOKEN_MUTATION,
        { refreshToken: attemptedRefreshToken },
        { autoRefresh: false, includeAccessToken: false },
      );

      const payload = result.refreshToken;
      try {
        await this.storeTokens(payload.accessToken, payload.refreshToken, { reason: "refresh" });
      } catch (error) {
        if (!(error instanceof SecretStoreAccessError)) throw error;
        // The backend refresh already succeeded and rotated the token. Keep the
        // new pair alive in memory instead of repeating a state-changing refresh.
        log.error("Refreshed auth session could not be persisted; keeping it in memory");
      }
      await this.setUser(payload.user);
      return payload.accessToken;
    } catch (err) {
      const terminalRefreshError = isTerminalRefreshError(err);
      if (terminalRefreshError) {
        log.warn("Refresh token is no longer valid; clearing stored auth session");
        await this.invalidateRejectedRefreshToken(attemptedRefreshToken);
      }
      throw err;
    }
  }

  private async invalidateRejectedRefreshToken(rejectedToken: string): Promise<void> {
    if (this.refreshToken !== rejectedToken) return;
    if (this.ownerSession) {
      this.sessionGeneration += 1;
      this.accessToken = null;
      this.refreshToken = null;
      await this.emitCredentialsChanged({ state: "cleared", reason: "refresh_rejected" });
      await this.setUser(null);
      return;
    }

    try {
      const storedRefreshToken = await this.secretStore.get(REFRESH_TOKEN_KEY);
      if (storedRefreshToken && storedRefreshToken !== rejectedToken) {
        // Another process refreshed and persisted a newer token after this
        // request started. Adopt it instead of deleting the newer session.
        this.refreshToken = storedRefreshToken;
        this.accessToken = (await this.secretStore.get(ACCESS_TOKEN_KEY)) ?? null;
        log.info("Preserving a newer auth session found in secure storage");
        return;
      }

      const hadCredentials = !!this.accessToken || !!this.refreshToken;
      this.accessToken = null;
      this.refreshToken = null;
      if (hadCredentials) {
        await this.emitCredentialsChanged({ state: "cleared", reason: "refresh_rejected" });
      }
      await this.setUser(null);
      await this.secretStore.delete(ACCESS_TOKEN_KEY);
      await this.secretStore.delete(REFRESH_TOKEN_KEY);
    } catch (error) {
      if (!(error instanceof SecretStoreAccessError)) throw error;
      const hadCredentials = !!this.accessToken || !!this.refreshToken;
      this.accessToken = null;
      this.refreshToken = null;
      this.secureStorageAvailable = false;
      if (hadCredentials) {
        await this.emitCredentialsChanged({ state: "cleared", reason: "refresh_rejected" });
      }
      await this.setUser(null);
      log.error("Rejected auth session could not be removed because secure storage is unavailable");
    }
  }

  /** Validate the current session by calling the ME query. */
  async validate(): Promise<GQL.MeResponse | null> {
    if (!this.accessToken) return null;

    try {
      log.info("validate: sending ME_QUERY...");
      const result = await this.graphqlFetch<{ me: GQL.MeResponse }>(ME_QUERY);
      log.info(`validate: success, user=${result.me.email}`);
      await this.setUser(result.me);
      return result.me;
    } catch (err) {
      const msg = getErrorMessage(err);
      const isAuthError = isSessionInvalidErrorMessage(msg);
      if (isJwtIllegalError(err)) {
        log.warn("validate: JWT rejected, keeping cached auth session", { reason: msg });
      } else if (isTerminalRefreshError(err)) {
        log.warn("validate: refresh token rejected; auth session was cleared", { reason: msg });
      } else if (isAuthError) {
        log.warn("validate: auth rejected, keeping cached auth session.", { reason: msg });
      } else {
        log.warn("validate: non-auth error, keeping tokens.", err);
      }
      return null;
    }
  }

  /** Best-effort cloud logout. */
  async logout(): Promise<void> {
    const refreshTokens = [
      ...new Set(
        [this.refreshToken, this.ownerSession?.refreshToken].filter((token): token is string =>
          Boolean(token),
        ),
      ),
    ];
    await this.clearTokens();
    for (const refreshToken of refreshTokens) {
      try {
        await this.graphqlFetch(
          LOGOUT_MUTATION,
          { refreshToken },
          { autoRefresh: false, includeAccessToken: false },
        );
      } catch {
        // Logout already cleared local credentials; cloud revocation is best-effort.
      }
    }
  }

  /** Log in with email/password credentials. Desktop calls Cloud, stores tokens, returns user. */
  async loginWithCredentials(input: {
    email: string;
    password: string;
    captchaToken?: string;
    captchaAnswer?: string;
  }): Promise<GQL.MeResponse> {
    const data = await this.graphqlFetch<{ login: GQL.AuthPayload }>(LOGIN_MUTATION, { input });
    await this.storeTokens(data.login.accessToken, data.login.refreshToken);
    await this.setUser(data.login.user);
    return data.login.user;
  }

  /** Register with email/password credentials. Desktop calls Cloud, stores tokens, returns user. */
  async registerWithCredentials(input: {
    email: string;
    password: string;
    name?: string;
    captchaToken?: string;
    captchaAnswer?: string;
    inviteCode?: string | null;
    attribution?: MarketingAttribution;
  }): Promise<GQL.MeResponse> {
    const data = await this.graphqlFetch<{ register: GQL.AuthPayload }>(REGISTER_MUTATION, {
      input,
    });
    await this.storeTokens(data.register.accessToken, data.register.refreshToken);
    await this.setUser(data.register.user);
    return data.register.user;
  }

  async getDesktopGoogleAuthConfig(): Promise<DesktopGoogleAuthConfig> {
    const data = await this.graphqlFetch<{
      desktopGoogleAuthConfig: DesktopGoogleAuthConfig;
    }>(DESKTOP_GOOGLE_AUTH_CONFIG_QUERY, undefined, {
      autoRefresh: false,
      includeAccessToken: false,
    });
    return data.desktopGoogleAuthConfig;
  }

  async exchangeDesktopGoogleCode(input: {
    code: string;
    codeVerifier: string;
    redirectUri: string;
  }): Promise<string> {
    const data = await this.graphqlFetch<{ exchangeDesktopGoogleCode: string }>(
      EXCHANGE_DESKTOP_GOOGLE_CODE_MUTATION,
      { input },
      { autoRefresh: false, includeAccessToken: false },
    );
    return data.exchangeDesktopGoogleCode;
  }

  async loginWithGoogle(input: GoogleLoginRequest): Promise<GQL.MeResponse> {
    const data = await this.graphqlFetch<{ googleLogin: GQL.AuthPayload }>(
      GOOGLE_LOGIN_MUTATION,
      { input },
      { autoRefresh: false, includeAccessToken: false },
    );
    await this.storeTokens(data.googleLogin.accessToken, data.googleLogin.refreshToken);
    await this.setUser(data.googleLogin.user);
    return data.googleLogin.user;
  }

  /** Request a CAPTCHA challenge from the Cloud. */
  async requestCaptcha(options?: {
    deterministicToken?: string;
  }): Promise<{ token: string; svg: string }> {
    const variables = options?.deterministicToken
      ? { deterministicToken: options.deterministicToken }
      : undefined;
    const data = await this.graphqlFetch<{ requestCaptcha: { token: string; svg: string } }>(
      REQUEST_CAPTCHA_MUTATION,
      variables,
    );
    return data.requestCaptcha;
  }

  /** Lightweight GraphQL fetch to the cloud backend. Public so config builder can use it. */
  async graphqlFetch<T = unknown>(
    query: string,
    variables?: Record<string, unknown>,
    options?: GraphqlFetchOptions,
  ): Promise<T> {
    const json = await this.graphqlFetchEnvelope<T>(query, variables, undefined, options);
    if (!json.data) {
      throw new Error("No data returned from cloud GraphQL");
    }
    return json.data;
  }

  /** GraphQL request that preserves top-level extensions for agent tool jobs. */
  async graphqlFetchEnvelope<T = unknown>(
    query: string,
    variables?: Record<string, unknown>,
    requestExtensions?: Record<string, unknown>,
    options?: GraphqlFetchOptions,
  ): Promise<GraphqlResponseEnvelope<T>> {
    const generation = this.sessionGeneration;
    const assertCurrentSession = () => {
      if (generation !== this.sessionGeneration)
        throw new GraphqlRequestError(
          "Account session changed; retry in the current account",
          "SESSION_CHANGED",
        );
    };
    const url = options?.url ?? getGraphqlUrl(this.locale);
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...this.backendRequestHeaders(),
    };
    const autoRefresh = options?.autoRefresh !== false;
    if (options?.includeAccessToken !== false && this.accessToken) {
      headers["Authorization"] = `Bearer ${this.accessToken}`;
    }

    const doFetch = async () => {
      assertCurrentSession();
      const response = await this.fetchFn(url, {
        method: "POST",
        headers,
        body: JSON.stringify({ query, variables, extensions: requestExtensions }),
      });
      assertCurrentSession();
      return response;
    };

    let res = await doFetch();

    let refreshed = false;
    if (autoRefresh && res.status === 401 && this.refreshToken) {
      headers["Authorization"] = `Bearer ${await this.refresh()}`;
      refreshed = true;
      res = await doFetch();
    }

    let json = (await res.json()) as GraphqlResponseEnvelope<T>;
    assertCurrentSession();

    // Some servers return auth errors as GraphQL errors (HTTP 200) rather than HTTP 401.
    // Attempt a token refresh if we haven't already.
    if (autoRefresh && json.errors?.length && !refreshed && this.refreshToken) {
      const msg = json.errors.map((e) => e.message).join("; ");
      if (isRecoverableAuthErrorMessage(msg)) {
        headers["Authorization"] = `Bearer ${await this.refresh()}`;
        res = await doFetch();
        json = (await res.json()) as GraphqlResponseEnvelope<T>;
      }
    }

    assertCurrentSession();
    if (json.errors?.length) {
      const msg = json.errors.map((e) => e.message).join("; ");
      const classified = json.errors.find((error) => typeof error.extensions?.code === "string");
      const code = classified?.extensions?.code as string | undefined;
      if (isJwtIllegalErrorMessage(msg) && code !== "REFRESH_TOKEN_REVOKED") {
        throw new JwtIllegalError(msg);
      }
      throw new GraphqlRequestError(msg, code, classified?.extensions);
    }
    return json;
  }
}
