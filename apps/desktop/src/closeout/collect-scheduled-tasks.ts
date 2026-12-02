import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { open, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { isAbsolute, resolve } from "node:path";
import {
  CLOSEOUT_LIMITS,
  CloseoutError,
  type CloseoutFile,
  type ScheduledTasksExport,
} from "./closeout-types.js";

/** `cron.list` rejects a larger page. */
const CRON_PAGE_LIMIT = 200;
/** Bounds the stat() calls one job's script text can cause. */
const MAX_PATH_CANDIDATES_PER_JOB = 50;

export interface CronRpc {
  request<T = unknown>(method: string, params?: unknown): Promise<T>;
}

interface CronListPage {
  jobs: Array<Record<string, unknown>>;
  total: number;
  offset: number;
  hasMore: boolean;
  nextOffset: number | null;
  snapshotRevision?: string;
}

export interface ScheduledTasksCollection {
  scheduledTasks: ScheduledTasksExport;
  files: CloseoutFile[];
  /** Files whose text was withheld only because the total text cap was spent. */
  filesOverTotalCap: number;
}

/** Every job (disabled ones included), paged. A page that disagrees with the first is an error. */
async function listAllCronJobs(rpc: CronRpc): Promise<Array<Record<string, unknown>>> {
  const jobs: Array<Record<string, unknown>> = [];
  let offset = 0;
  let revision: string | undefined;
  for (;;) {
    const page = await rpc.request<CronListPage>("cron.list", {
      includeDisabled: true,
      limit: CRON_PAGE_LIMIT,
      offset,
    });
    if (!page || !Array.isArray(page.jobs) || typeof page.hasMore !== "boolean") {
      throw new CloseoutError("COLLECT_FAILED", "cron.list returned an invalid page");
    }
    if (revision !== undefined && page.snapshotRevision !== revision) {
      throw new CloseoutError(
        "COLLECT_FAILED",
        "Scheduled tasks changed while they were being read; try again",
      );
    }
    revision = page.snapshotRevision;
    jobs.push(...page.jobs);
    if (!page.hasMore) {
      if (jobs.length !== page.total) {
        throw new CloseoutError(
          "COLLECT_FAILED",
          `cron.list returned ${jobs.length} of ${page.total} scheduled tasks`,
        );
      }
      return jobs;
    }
    if (page.jobs.length === 0 || page.nextOffset === null || page.nextOffset <= offset) {
      throw new CloseoutError("COLLECT_FAILED", "cron.list paging made no progress");
    }
    offset = page.nextOffset;
  }
}

/** Split a shell-like command line into words, honouring single and double quotes. */
export function splitCommandLine(command: string): string[] {
  const words: string[] = [];
  let current = "";
  let quote: string | null = null;
  let started = false;
  for (const char of command) {
    if (quote) {
      if (char === quote) quote = null;
      else current += char;
    } else if (char === '"' || char === "'") {
      quote = char;
      started = true;
    } else if (/\s/.test(char)) {
      if (started) words.push(current);
      current = "";
      started = false;
    } else {
      current += char;
      started = true;
    }
  }
  if (started) words.push(current);
  return words;
}

const SCRIPT_PATH_PATTERN = /(?:[A-Za-z]:\\|~\/|\/)[^\s"'`<>|;&()[\]{}]+/g;

/** Path-looking tokens in inline script text. Existence is checked later; false hits cost one stat. */
function pathsInScriptText(script: string): string[] {
  return [...script.matchAll(SCRIPT_PATH_PATTERN)].map((match) => match[0].replace(/[.,:]+$/, ""));
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : [];
}

/** Words that may name a local file: each argv entry, and the value of `--flag=value`. */
function wordsToPaths(words: string[]): string[] {
  const out: string[] = [];
  for (const word of words) {
    out.push(word);
    const equals = word.indexOf("=");
    if (word.startsWith("-") && equals > 0) out.push(word.slice(equals + 1));
  }
  return out;
}

/**
 * The local paths a job explicitly points at: a `command` payload's argv, an
 * inline `script` payload, and an `on-exit` / `stream` schedule's command.
 * Agent-turn message text is never scanned.
 */
export function extractJobPathCandidates(job: Record<string, unknown>): string[] {
  const payload = (job.payload ?? {}) as Record<string, unknown>;
  const schedule = (job.schedule ?? {}) as Record<string, unknown>;
  const raw: Array<{ value: string; cwd?: string }> = [];
  const add = (values: string[], cwd: unknown) => {
    for (const value of values) {
      raw.push({ value, cwd: typeof cwd === "string" && cwd ? cwd : undefined });
    }
  };

  if (payload.kind === "command") {
    add(wordsToPaths(stringList(payload.argv)), payload.cwd);
  } else if (payload.kind === "script" && typeof payload.script === "string") {
    add(pathsInScriptText(payload.script), undefined);
  }
  if (schedule.kind === "on-exit" && typeof schedule.command === "string") {
    add(wordsToPaths(splitCommandLine(schedule.command)), schedule.cwd);
  } else if (schedule.kind === "stream") {
    add(wordsToPaths(stringList(schedule.command)), schedule.cwd);
  }

  const resolved = new Set<string>();
  for (const { value, cwd } of raw) {
    if (!value) continue;
    let candidate = value;
    if (candidate === "~" || candidate.startsWith("~/")) candidate = resolve(homedir(), candidate.slice(2));
    if (!isAbsolute(candidate)) {
      // A bare relative word is only a path when the job says where it runs.
      if (!cwd) continue;
      candidate = resolve(cwd, candidate);
    }
    resolved.add(candidate);
    if (resolved.size >= MAX_PATH_CANDIDATES_PER_JOB) break;
  }
  return [...resolved];
}

async function sha256OfFile(path: string): Promise<string> {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk as Buffer);
  return hash.digest("hex");
}

const utf8 = new TextDecoder("utf-8", { fatal: true });

/** The text of a small file, or null when it is not valid UTF-8 text (binary). */
function decodeText(bytes: Buffer): string | null {
  if (bytes.includes(0)) return null;
  try {
    return utf8.decode(bytes);
  } catch {
    return null;
  }
}

interface FileFacts {
  sizeBytes: number;
  sha256: string;
  /** Decoded text when the file is small, valid text; otherwise null. */
  text: string | null;
}

/**
 * Facts about a regular file, or `undefined` when the path is not an existing
 * regular file (missing, a directory, a device). Other I/O errors throw.
 */
async function readFileFacts(path: string): Promise<FileFacts | undefined> {
  let info;
  try {
    info = await stat(path);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT" || code === "ENOTDIR" || code === "ENAMETOOLONG") return undefined;
    throw error;
  }
  if (!info.isFile()) return undefined;
  if (info.size > CLOSEOUT_LIMITS.fileTextBytes) {
    return { sizeBytes: info.size, sha256: await sha256OfFile(path), text: null };
  }
  const handle = await open(path, "r");
  try {
    const bytes = await handle.readFile();
    return {
      sizeBytes: bytes.length,
      sha256: createHash("sha256").update(bytes).digest("hex"),
      text: decodeText(bytes),
    };
  } finally {
    await handle.close();
  }
}

/**
 * Read every scheduled task through the gateway and attach the local files the
 * jobs point at. Text beyond the per-file cap, binary files, and text past the
 * total cap are listed with `text: null` rather than dropped.
 */
export async function collectScheduledTasks(rpc: CronRpc): Promise<ScheduledTasksCollection> {
  const jobs = await listAllCronJobs(rpc);
  const files: CloseoutFile[] = [];
  const factsByPath = new Map<string, FileFacts | undefined>();
  let textBytesUsed = 0;
  let filesOverTotalCap = 0;

  for (const job of jobs) {
    const jobId = job.id;
    if (typeof jobId !== "string" || !jobId) {
      throw new CloseoutError("COLLECT_FAILED", "cron.list returned a job without an id");
    }
    for (const path of extractJobPathCandidates(job)) {
      if (!factsByPath.has(path)) factsByPath.set(path, await readFileFacts(path));
      const facts = factsByPath.get(path);
      if (!facts) continue;
      let text = facts.text;
      if (text !== null) {
        const textBytes = Buffer.byteLength(text, "utf-8");
        if (textBytesUsed + textBytes > CLOSEOUT_LIMITS.totalFileTextBytes) {
          text = null;
          filesOverTotalCap += 1;
        } else {
          textBytesUsed += textBytes;
        }
      }
      files.push({ jobId, path, sizeBytes: facts.sizeBytes, sha256: facts.sha256, text });
    }
  }
  return { scheduledTasks: { cronJobs: jobs }, files, filesOverTotalCap };
}
