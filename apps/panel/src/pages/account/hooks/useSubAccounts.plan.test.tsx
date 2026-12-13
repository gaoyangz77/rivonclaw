// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "../../../i18n/index.js";
import { limitRefusal } from "../../../../test/plan-notice-fixtures.js";
import { useSubAccounts } from "./useSubAccounts.js";

const apollo = vi.hoisted(() => ({
  create: vi.fn(),
  refetch: vi.fn(async () => ({})),
}));
const showToast = vi.hoisted(() => vi.fn());

vi.mock("../../../components/Toast.js", () => ({ useToast: () => ({ showToast }) }));
vi.mock("@apollo/client/react", () => ({
  useQuery: () => ({ data: undefined, loading: false, error: undefined, refetch: apollo.refetch }),
  useMutation: (document: { definitions: Array<{ kind: string; name?: { value: string } }> }) => [
    document.definitions.find((definition) => definition.kind === "OperationDefinition")?.name?.value ===
    "CreateAccountMember"
      ? apollo.create
      : vi.fn(),
    { loading: false },
  ],
}));

beforeEach(() => {
  apollo.create.mockReset();
  showToast.mockReset();
});

const input = { email: "a@example.com", password: "secret", roleId: "role-1", name: null };

describe("useSubAccounts plan refusals (ADR-136)", () => {
  it("keeps a refusal by the plan for the plan notice instead of toasting a raw error", async () => {
    const refusal = limitRefusal(3, 3);
    apollo.create.mockRejectedValue(refusal);
    const { result } = renderHook(() => useSubAccounts());
    let saved: string | null | undefined;
    await act(async () => {
      saved = await result.current.createMember(input);
    });
    expect(saved).toBeNull();
    expect(result.current.planRefusal).toBe(refusal);
    expect(showToast).not.toHaveBeenCalled();
  });

  it("toasts any other failure, and the next request clears an earlier refusal", async () => {
    apollo.create.mockRejectedValueOnce(limitRefusal(3, 3)).mockRejectedValueOnce(new Error("email taken"));
    const { result } = renderHook(() => useSubAccounts());
    await act(async () => {
      await result.current.createMember(input);
    });
    await act(async () => {
      await result.current.createMember(input);
    });
    expect(result.current.planRefusal).toBeNull();
    expect(showToast).toHaveBeenCalledTimes(1);
    expect(showToast.mock.calls[0]![0]).toContain("email taken");
  });

  it("resolves to the new member's id, so a role's own editor can open for that member", async () => {
    apollo.create.mockResolvedValue({ data: { createAccountMember: { id: "member-new" } } });
    const { result } = renderHook(() => useSubAccounts());
    let created: string | null | undefined;
    await act(async () => {
      created = await result.current.createMember(input);
    });
    expect(created).toBe("member-new");
  });
});
