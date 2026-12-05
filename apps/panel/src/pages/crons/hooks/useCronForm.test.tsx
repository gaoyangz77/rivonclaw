import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCronForm } from "./useCronForm.js";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

const { fetchChannelStatus, fetchAllowlist } = vi.hoisted(() => ({
  fetchChannelStatus: vi.fn(),
  fetchAllowlist: vi.fn(),
}));

vi.mock("../../../api/channels.js", () => ({
  fetchChannelStatus,
  fetchAllowlist,
}));

describe("useCronForm", () => {
  beforeEach(() => {
    fetchChannelStatus.mockResolvedValue({
      channelAccounts: {},
      channelLabels: {},
      channelOrder: [],
    });
    fetchAllowlist.mockResolvedValue({ allowlist: [], labels: {} });
  });

  it("submits only the cron job fields; a job has no tool set of its own", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    const { result } = renderHook(() =>
      useCronForm({
        mode: "edit",
        initialData: {
          id: "job-1",
          name: "Existing job",
          enabled: true,
          createdAtMs: 1,
          updatedAtMs: 1,
          schedule: { kind: "cron", expr: "0 * * * *" },
          sessionTarget: "isolated",
          wakeMode: "now",
          payload: { kind: "agentTurn", message: "hello" },
          state: {},
        },
        onSubmit,
      }),
    );

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(onSubmit).toHaveBeenCalledTimes(1);
    const params = onSubmit.mock.calls[0][0] as Record<string, unknown>;
    expect(params).toMatchObject({
      schedule: { kind: "cron", expr: "0 * * * *" },
      payload: { kind: "agentTurn", message: "hello" },
    });
    expect(Object.keys(params).some((key) => key.toLowerCase().includes("profile"))).toBe(false);
  });
});
