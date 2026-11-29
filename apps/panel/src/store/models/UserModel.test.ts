import { describe, expect, it, vi } from "vitest";
import { getSnapshot } from "mobx-state-tree";
import { GQL } from "@rivonclaw/core";
import { UserModel } from "./UserModel.js";
import { SET_ACCOUNT_PREFERENCES_MUTATION } from "../../api/auth-queries.js";

const BASE = { userId: "u1", email: "owner@example.com", createdAt: "2026-11-29T00:00:00Z" };

describe("UserModel.setAccountPreferences", () => {
  it("sends only the given fields and leaves the node to the host feed", async () => {
    const mutate = vi.fn().mockResolvedValue({ data: {} });
    const user = UserModel.create(BASE, { apolloClient: { mutate } });

    await user.setAccountPreferences({ locale: GQL.AppLocale.Zh });

    expect(mutate).toHaveBeenCalledWith({
      mutation: SET_ACCOUNT_PREFERENCES_MUTATION,
      variables: { locale: GQL.AppLocale.Zh },
    });
    expect(user.locale).toBeNull();
    expect(user.timeZone).toBeNull();
  });

  it("rejects when the backend rejects and leaves the stored values unchanged", async () => {
    const mutate = vi.fn().mockRejectedValue(new Error("Only the account owner can do this"));
    const user = UserModel.create(
      { ...BASE, locale: GQL.AppLocale.De, timeZone: GQL.SupportedTimezone.EuropeBerlin },
      { apolloClient: { mutate } },
    );
    const before = getSnapshot(user);

    await expect(
      user.setAccountPreferences({ timeZone: GQL.SupportedTimezone.AsiaShanghai }),
    ).rejects.toThrow("Only the account owner can do this");
    expect(getSnapshot(user)).toEqual(before);
  });
});

describe("account preferences documents", () => {
  it("every document that returns the current user selects the two preferences", async () => {
    const { print } = await import("graphql");
    const queries = await import("../../api/auth-queries.js");
    const documents = [
      queries.ME_QUERY,
      queries.ENROLL_MODULE_MUTATION,
      queries.SET_ACCOUNT_PREFERENCES_MUTATION,
      queries.LOGIN_MUTATION,
      queries.REGISTER_MUTATION,
      queries.REFRESH_TOKEN_MUTATION,
    ];
    for (const document of documents) {
      const text = print(document);
      expect(text).toContain("locale");
      expect(text).toContain("timeZone");
    }
  });
});
