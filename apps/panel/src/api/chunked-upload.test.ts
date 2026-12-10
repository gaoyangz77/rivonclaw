import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getHost, installHost, type HostAdapter } from "../host/index.js";
import { uploadFileInChunks } from "./chunked-upload.js";

const desktop = getHost();
const cloudFetch = vi.fn();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  cloudFetch.mockReset();
  installHost({ ...desktop, cloud: { fetch: cloudFetch } } as HostAdapter);
});
afterEach(() => {
  vi.useRealTimers();
  installHost(desktop);
});

function session(chunkBytes: number, chunkCount: number) {
  return json({ uploadId: "u1", chunkBytes, chunkCount });
}

describe("uploadFileInChunks", () => {
  it("creates a session, sends each slice in order, reports progress and completes", async () => {
    cloudFetch
      .mockResolvedValueOnce(session(4, 3))
      .mockImplementation(async () => json({ ok: true }));
    const progress = vi.fn();
    const file = new File(["0123456789"], "a.mp4", { type: "video/mp4" });
    await expect(
      uploadFileInChunks({ file, purpose: "CS_VIDEO_REPLY", onProgress: progress }),
    ).resolves.toBe("u1");
    const calls = cloudFetch.mock.calls;
    expect(JSON.parse(calls[0][1].body)).toEqual({
      purpose: "CS_VIDEO_REPLY", fileName: "a.mp4", mimeType: "video/mp4", sizeBytes: 10,
    });
    expect(calls.slice(1, 4).map(([path, init]) => [path, init.method])).toEqual([
      ["/api/cloud/uploads/sessions/u1/chunks/1", "PUT"],
      ["/api/cloud/uploads/sessions/u1/chunks/2", "PUT"],
      ["/api/cloud/uploads/sessions/u1/chunks/3", "PUT"],
    ]);
    expect(calls.slice(1, 4).map(([, init]) => (init.body as Blob).size)).toEqual([4, 4, 2]);
    expect(calls[4][0]).toBe("/api/cloud/uploads/sessions/u1/complete");
    expect(progress.mock.calls).toEqual([[0, 10], [4, 10], [8, 10], [10, 10]]);
  });

  it("retries a slice after a network error or 5xx, then gives up after three tries", async () => {
    cloudFetch
      .mockResolvedValueOnce(session(10, 1))
      .mockRejectedValueOnce(new TypeError("network"))
      .mockResolvedValueOnce(json({ error: "bad gateway" }, 502))
      .mockResolvedValueOnce(json({ ok: true }))
      .mockResolvedValueOnce(json({ uploadId: "u1" }));
    const done = uploadFileInChunks({ file: new File(["x"], "a.mp4"), purpose: "CS_VIDEO_REPLY" });
    await vi.runAllTimersAsync();
    await expect(done).resolves.toBe("u1");
    expect(cloudFetch).toHaveBeenCalledTimes(5);

    cloudFetch.mockReset().mockResolvedValueOnce(session(10, 1));
    cloudFetch.mockRejectedValue(new TypeError("network"));
    const failed = uploadFileInChunks({ file: new File(["x"], "a.mp4"), purpose: "CS_VIDEO_REPLY" });
    const assertion = expect(failed).rejects.toThrow("network");
    await vi.runAllTimersAsync();
    await assertion;
    expect(cloudFetch).toHaveBeenCalledTimes(4);
  });

  it("does not retry a 4xx answer", async () => {
    cloudFetch
      .mockResolvedValueOnce(session(10, 1))
      .mockResolvedValueOnce(json({ error: "wrong size" }, 400));
    await expect(
      uploadFileInChunks({ file: new File(["x"], "a.mp4"), purpose: "CS_VIDEO_REPLY" }),
    ).rejects.toThrow("wrong size");
    expect(cloudFetch).toHaveBeenCalledTimes(2);
  });

  it("stops before the next slice when aborted", async () => {
    const controller = new AbortController();
    cloudFetch.mockResolvedValueOnce(session(1, 3)).mockImplementation(async () => {
      controller.abort();
      return json({ ok: true });
    });
    await expect(
      uploadFileInChunks({
        file: new File(["abc"], "a.mp4"), purpose: "CS_VIDEO_REPLY", signal: controller.signal,
      }),
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(cloudFetch).toHaveBeenCalledTimes(2);
  });
});
