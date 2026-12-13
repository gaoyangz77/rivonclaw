import { describe, expect, it, vi } from "vitest";
import {
  assignSavedDeveloperToBackend,
  runsOutreachInCloud,
} from "./affiliate-team-cloud-utils.js";

const refusal = (code: string) => ({ errors: [{ extensions: { code } }] });
const developer = { id: "bd-1", archivedAt: null, executor: "NONE" };

describe("runsOutreachInCloud", () => {
  it("is the web host with the cloud available, or a developer already in the cloud", () => {
    expect(
      runsOutreachInCloud({ desktopHost: false, cloudAvailable: true, executor: "NONE" }),
    ).toBe(true);
    expect(
      runsOutreachInCloud({ desktopHost: false, cloudAvailable: false, executor: "BACKEND" }),
    ).toBe(true);
    expect(
      runsOutreachInCloud({ desktopHost: false, cloudAvailable: false, executor: "NONE" }),
    ).toBe(false);
  });

  it("is never true on Desktop", () => {
    expect(
      runsOutreachInCloud({ desktopHost: true, cloudAvailable: true, executor: "BACKEND" }),
    ).toBe(false);
  });
});

describe("assignSavedDeveloperToBackend", () => {
  it("assigns an active developer and returns the assigned record", async () => {
    const assigned = { ...developer, executor: "BACKEND" };
    const assign = vi.fn().mockResolvedValue(assigned);

    const outcome = await assignSavedDeveloperToBackend(developer, assign);

    expect(assign).toHaveBeenCalledWith("bd-1");
    expect(outcome).toEqual({ developer: assigned, pendingStart: false });
  });

  it("does not assign an archived developer or one the backend already serves", async () => {
    const assign = vi.fn();
    await assignSavedDeveloperToBackend({ ...developer, archivedAt: "2026-12-01" }, assign);
    await assignSavedDeveloperToBackend({ ...developer, executor: "BACKEND" }, assign);
    expect(assign).not.toHaveBeenCalled();
  });

  it("treats an account with no shop on the backend as pending, not as a failure", async () => {
    const assign = vi.fn().mockRejectedValue(refusal("AFFILIATE_ACCOUNT_NOT_ON_BACKEND"));

    const outcome = await assignSavedDeveloperToBackend(developer, assign);

    expect(outcome).toEqual({ developer, pendingStart: true });
  });

  it("propagates any other refusal", async () => {
    const error = refusal("BACKEND_EXECUTOR_DISABLED");
    await expect(
      assignSavedDeveloperToBackend(developer, vi.fn().mockRejectedValue(error)),
    ).rejects.toBe(error);
  });
});
