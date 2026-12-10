import { CLOUD_REST, buildPath } from "@rivonclaw/core/api-contract";
import { getHost } from "../host/index.js";
import { cloudFetchJson } from "./cloud-client.js";
import { readJsonResponse } from "./client.js";

export type ChunkedUploadPurpose = "CS_VIDEO_REPLY" | "AFFILIATE_DRAFT_ATTACHMENT";

const CHUNK_ATTEMPTS = 3;
const RETRY_BACKOFF_MS = [500, 1500];

function abortError(): Error {
  return new DOMException("Upload aborted", "AbortError");
}

function pause(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(abortError());
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function putChunk(
  uploadId: string,
  chunkNumber: number,
  body: Blob,
  signal?: AbortSignal,
): Promise<void> {
  const path = buildPath(CLOUD_REST["uploads.sessionChunk"], {
    uploadId,
    chunkNumber: String(chunkNumber),
  });
  for (let attempt = 1; ; attempt += 1) {
    if (signal?.aborted) throw abortError();
    let res: Response | undefined;
    try {
      res = await getHost().cloud.fetch(path, {
        method: "PUT",
        headers: { "Content-Type": "application/octet-stream" },
        body,
        signal,
      });
    } catch (error) {
      if (signal?.aborted) throw abortError();
      // A network failure is transient; fall through to the retry below.
      if (attempt >= CHUNK_ATTEMPTS) throw error;
    }
    if (res && res.status < 500) {
      await readJsonResponse(res);
      return;
    }
    if (res && attempt >= CHUNK_ATTEMPTS) await readJsonResponse(res);
    await pause(RETRY_BACKOFF_MS[attempt - 1] ?? 1500, signal);
  }
}

/**
 * Uploads `file` to the backend in server-sized slices, one at a time, and
 * returns the finished upload's id. Each slice is its own short request, so a
 * slow connection never hits the edge's per-request time limit. A slice that
 * fails on the network or with a 5xx is re-sent up to 3 times; aborting
 * `signal` stops before the next request.
 */
export async function uploadFileInChunks(input: {
  file: File;
  purpose: ChunkedUploadPurpose;
  signal?: AbortSignal;
  /** Called after each slice with bytes delivered so far and the file size. */
  onProgress?: (sentBytes: number, totalBytes: number) => void;
}): Promise<string> {
  const { file, purpose, signal, onProgress } = input;
  if (signal?.aborted) throw abortError();
  const session = await cloudFetchJson<{ uploadId: string; chunkBytes: number; chunkCount: number }>(
    CLOUD_REST["uploads.sessions"].path,
    {
      method: "POST",
      signal,
      body: JSON.stringify({
        purpose,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: file.size,
      }),
    },
  );
  onProgress?.(0, file.size);
  for (let chunk = 1; chunk <= session.chunkCount; chunk += 1) {
    const start = (chunk - 1) * session.chunkBytes;
    const end = Math.min(start + session.chunkBytes, file.size);
    await putChunk(session.uploadId, chunk, file.slice(start, end), signal);
    onProgress?.(end, file.size);
  }
  await cloudFetchJson(
    buildPath(CLOUD_REST["uploads.sessionComplete"], { uploadId: session.uploadId }),
    { method: "POST", signal },
  );
  return session.uploadId;
}
