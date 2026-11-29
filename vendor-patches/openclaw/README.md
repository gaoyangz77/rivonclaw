# OpenClaw Patch Stack

This directory is the source of truth for RivonClaw-owned changes applied on
top of the OpenClaw commit pinned by `.openclaw-version`.

## Rules

- Keep one feature or upstream gap per patch.
- Prefer hooks, plugins, config, and RivonClaw-side adaptations over patches.
- Every patch needs a removal condition and a test that fails without it.
- Generate patches with `git format-patch` from a disposable vendor workspace.
- Never leave hand-edited source changes in the canonical `vendor/openclaw`.
- A clean replay is necessary but does not replace a semantic audit on upgrade.

Replay the stack with:

```sh
bash scripts/provision-vendor-patched.sh --target tmp/vendor-patched/openclaw
```

## Current Patches

### 0002 - Per-session tool visibility hook

Adds `before_tool_resolve` after the complete core plus MCP/LSP tool surface is
assembled and before tool-search projection. RivonClaw's capability manager
uses it to hide tools from the LLM per session while `before_tool_call` remains
the enforcement layer.

Removal: upstream exposes a per-session hook that filters the complete
model-visible tool surface.

### 0003 - Raw prompt mode

Adds `promptMode: "raw"`, returning only the caller-provided system prompt.
Customer-service personas use this to avoid OpenClaw identity and runtime text.

Removal: upstream supports a fully caller-owned system prompt mode.

### 0004 - Safe new-account QR login

Prevents a QR login without `accountId` from stopping every existing account
for the channel. Existing-account relogin and takeover behavior is preserved.

Removal: upstream distinguishes new-account login from account relogin.

### 0009 - Desktop runtime guidance

Replaces CLI lifecycle instructions in the agent prompt with RivonClaw's
first-class gateway and session tools.

Removal: upstream exposes host-specific prompt section overrides.

### 0010 - RivonClaw agent branding

Brands agent-visible identity, gateway, update, messaging, and workspace text
as RivonClaw Desktop while retaining OpenClaw references for upstream source,
docs, protocol paths, and the underlying runtime.

Removal: upstream exposes host branding or a post-build prompt transform.

### 0012 - Desktop startup recovery controls

Adds `OPENCLAW_DISABLE_OUTBOUND_DELIVERY_RECOVERY` and
`OPENCLAW_DISABLE_SESSION_RESTART_RECOVERY`. RivonClaw uses these to avoid
replaying backend-owned customer-service work during desktop startup.

Removal: upstream exposes first-class recovery policy configuration.

### 0014 - RivonClaw remote-media resolver

Resolves remote media through the authenticated local Desktop media-cache
bridge before OpenClaw's guarded fetch. Global routes fall back to the original
URL; CN relay failures are explicit.

Removal: upstream provides a host-owned remote-media URL resolver hook.

### 0015 - Hide media model overrides

Removes per-call `model` fields from image and video tool schemas and ignores
caller-supplied model fields. Model selection remains controlled by configured
RivonClaw profiles.

Removal: upstream provides a policy switch for media model overrides.

### 0016 - Session context-token patching

Exposes `contextTokens` through `sessions.patch` so customer-service sessions
can use a lower effective context cap.

Removal: upstream supports this field through a stable session settings API.

### 0017 - Explicit session checkpoint RPC

Adds `sessions.checkpoint.create`, backed by OpenClaw's current transcript-leaf
checkpoint store. RivonClaw records a stable boundary before customer-service
dispatch and supplies a caller-owned checkpoint id.

Removal: upstream exposes an equivalent explicit checkpoint API.

### 0019 - Image prompt worker process

Runs the heavy built-in image tool prompt path in a child process, with a
main-process fallback. Runtime setup occurs inside the worker so cold startup
does not consume the provider request timeout budget.

Removal: upstream provides equivalent worker-backed image execution.

### 0023 - Feishu task lifetime after queue eviction

Bounds only Feishu's per-chat ordering chain after five minutes while returning
the original task promise to the receiver. The streaming card therefore stays
attached to a still-running agent retry without blocking later chat messages.

Removal: upstream independently bounds ordering without resolving the original
caller-facing task.

### 0027 - Preserve failed Feishu quote context

Retries transient and rate-limited quoted-message reads, makes terminal fetch
failures diagnostic instead of collapsing them to `null`, and passes an
explicit unavailable-quote marker to the agent so it cannot mistake the
employee's reply for complete context. Successfully fetched quotes retain their
existing behavior.

Removal: upstream retries quoted-message reads, surfaces diagnostic failures,
and preserves an explicit unavailable-quote marker in agent context.

### 0028 - Trusted Feishu raw card sends

Allows trusted Desktop Gateway clients with `operator.admin` scope to send a
structured Schema 2.0 card through `params.card` without rewriting its payload.
Card interaction callbacks go directly to the Backend and are intentionally not
handled by OpenClaw or the event bridge.

Removal: upstream bundled Feishu officially accepts `operator.admin`-scoped
Schema 2.0 `params.card` sends without rewriting the payload.

### 0029 - Compaction-failure lifecycle reset

Resets the durable SQLite lifecycle after an unrecoverable automatic compaction
or context-overflow failure. The failed transcript remains available, while the
next user turn no longer re-enters the same broken context. If lifecycle reset
is unavailable, OpenClaw retains its upstream preserved-session behavior.

Removal: upstream provides equivalent bounded lifecycle recovery that preserves
the failed transcript without repeatedly routing later turns into it.

### 0030 - Per-run silent completion through Agent RPC

Exposes OpenClaw's existing `allowEmptyAssistantReplyAsSilent` option through
the Gateway Agent RPC and command runner. RivonClaw enables it only for normal
customer-service dispatches, so a clean empty assistant turn can be acknowledged
without changing Main, Affiliate, or summary-agent behavior.

Removal: upstream forwards `allowEmptyAssistantReplyAsSilent` through the Agent
RPC, or provides an equivalent per-run silent-completion option.

### 0032 - Expose embedded-host state migrations

Exports OpenClaw's existing startup, workspace, auth-profile, and
maintenance-authorized agent database migration APIs through the stable
`plugin-sdk/node-host` boundary. RivonClaw Desktop starts an embedded Gateway
without the OpenClaw node-host or Doctor flow, so it must invoke the same
official migrations before connecting. The maintenance lease export is required
by OpenClaw v2's stopped-writer fence for versioned agent schema rebuilds.

Removal: OpenClaw exposes all four migration surfaces from a stable public
runtime, or RivonClaw starts Gateway through a host flow that invokes them
itself.

### 0034 - Feishu websocket liveness timeout

Raises the Feishu long-connection ping timeout from upstream's 3s to 60s. The
Lark SDK terminates the socket unless an inbound frame arrives within that
window of each ping. Because the deadline is measured inside the gateway's
event loop, any stall exceeds it regardless of link quality: a desktop host
running concurrent CS agents was measured with a median event-loop delay of
9.9s and a peak of 22.9s while its round trip to open.feishu.cn was ~75ms. Each
false termination blinds the connection for a 0-30s reconnect nonce plus 120s
between retries, during which Feishu has no online long-connection consumer and
interactive card callbacks fail with "target callback service is offline". 60s
clears the measured stalls and still detects a genuinely half-open socket well
inside one ~120s ping cycle.

Removal: upstream makes the Feishu websocket ping timeout configurable, or
raises it above the range a gateway event-loop stall can cross.

### 0036 - Feishu visible delivery custody backport

Backports OpenClaw commit `1096ca2a708f600386b6efd349823c759e041fcc`.
The pinned vendor already records ambiguous final delivery as notice debt, but
predates the Feishu follow-up that recognizes an already-visible partial CardKit
delivery as delivered. Without the follow-up, the next inbound turn emits a
false warning that the previous reply could not be confirmed.

Removal: drop this patch when `.openclaw-version` includes upstream commit
`1096ca2a708f600386b6efd349823c759e041fcc` (`fix(feishu): retain partial custody
on preview cleanup`) or an equivalent successor.

### 0037 - Lazy Playwright loading for Windows CLI

Backports OpenClaw PR `#127035`, commit
`b1b2608f8ca9a56d573487c7eae8ecbdfa3aa8cc`, so CLI registration does not
eagerly import browser policy and Playwright while building the packaged
Windows runtime.

Removal: drop this patch when `.openclaw-version` contains that commit or an
equivalent lazy-loading implementation and the packaged Windows CLI sentinel
passes on pristine vendor.

### 0042 - Bounded Feishu media upload retries

Retries transient network failures from Feishu image and file uploads up to
three total attempts with exponential full-jitter backoff. The retry boundary
stays before message dispatch, permanent API failures remain single-attempt,
and a recovered upload produces only one visible message.

Removal: upstream provides equivalent bounded transient retries for
`im/v1/files` and `im/v1/images` while preserving single-attempt permanent
failures and single-shot message dispatch. OpenClaw PR `#104322` alone is not
sufficient because it intentionally leaves media uploads single-attempt.

### 0043 - Size-aware SQLite integrity budget

Backports OpenClaw commit `a6a4e88da29863c8527bef2710f7090e3a0d95d8`
(PR `#141918`) together with its prerequisite
`31a823079ed837c43ac0cd85a0c46d9dcbc6750c` (PR `#141669`). The pinned vendor
gives the asynchronous admission and maintenance integrity child a fixed
30-second lifetime, so a healthy multi-GB agent database is killed mid-scan,
Gateway startup fails, and every restart repeats the same scan. The backport
budgets 30 seconds plus one second per 32 MiB, capped at 30 minutes, and
reports path, size, budget, and the last observed child phase on timeout.
Doctor read-only inspection timeouts (`c245214aa71`) and moving cold cleanup
checks off the main thread (`efa6acb1aea`) are intentionally not carried.

Removal: drop this patch when `.openclaw-version` contains upstream commit
`a6a4e88da29863c8527bef2710f7090e3a0d95d8`.

### 0044 - Bounded lifecycle cleanup planning

`memory-core` runs `cleanupSessionLifecycleArtifacts` against every configured
agent on each `gateway_start`, even with dreaming disabled. The pinned planner
selected `entry_json` for every `session_nodes` row (never read) and then
parsed the whole store, so every session's saved prompts were materialized
twice. A merchant with a 6.7 GiB customer-service agent database OOMed the
4 GB Gateway heap seconds after ready, on every restart. The planner now reads
full entries only for rows inside the lifecycle key prefix and takes
references from the streamed metadata projection. On a synthetic 6,002-session
store the original planner OOMs alone; the patched one stays near 110 MB.

Removal: upstream `planSessionLifecycleArtifactCleanup` no longer calls
`readSessionEntryStore(database)` without `sessionKeys` (still present on
upstream `main` as of `ff543747d5c`, 2026-09-09).

## Dropped In v2026.9.3

Audited on pristine `1391f7cd2d40ab5bbcf2f5f831d3a64f520e72d7` without
downstream patches. The following upstream commits are verified ancestors.

- `0035`: `1544e2345589cd8e472d44cfc0a6aacd8ad8c2a3` and
  `e19a7694cef6d38140033f798215103dd638fafb` make both shared known-key
  helpers use exact reads and canonical-key resolution. Real SQLite tests
  observe indexed `session_key = ?` queries, at most one row per query, no
  catalog listing, and no unrelated payload parsing. Missing-store reads now
  remain read-only; the next write creates the configured agent database.
  `sessions.describe` explicitly requests direct children; `sessions.get`
  does not. Keep the upstream ownership checks and internal-effects filtering.
  This does **not** resolve broad Gateway `sessions.list` materialization.
  Related proposal `257b8e0` is **not** an ancestor of this tag.
- `0039`: `97bc908f8850872b960c36dfb58752f6c3a3b653` adds Windows identity
  to shared `getFileLockProcessStartTime`, used by both cron claim and stale
  owner checks. It caches successful self probes only and shares a bounded
  deadline across PowerShell and WMIC. Real receipt-store tests with mocked
  Windows probes cover missing-identity retry, persisted epoch-millisecond
  identity, live-owner conflict, and PID-reuse takeover. The private cron-side
  reader is obsolete. These tests ran on macOS, **not real Windows**.
- `0041`: `592253ffd1039d877a9ce2cacbde5702176ea297` and
  `c893a1f8453191951bce75a8769fc5db8e775d68` perform schema-17 additive repair,
  canonical index repair, and validation in one migration transaction. Real
  SQLite tests with the actual maintenance lease/heartbeat worker cover
  repair to schema 19, preserved data, idempotence, unsupported participant
  drift rollback, and interrupted-DDL rollback/retry. The embedded-host exports
  in `0032` remain a separate requirement.

Regression tests are retained, not removed with the patches. See
[tests/README.md](tests/README.md) for commands and proof limits. The retained
suite passes 14 behavioral tests plus 10 Desktop source-contract checks on
pristine v2026.9.3; the initial audit also passed 36 upstream process-identity
helper tests. The existing built-runtime migration regression in
`packages/gateway/src/vendor/state-migration.test.ts` is preserved and accepts
`OPENCLAW_VENDOR_ROOT`, but still requires the coordinator's rebuilt runtime.
Real Windows scheduled/manual cron, packaged startup, and large-store
benchmarks remain upgrade acceptance checks, not claims of this retirement.

## Dropped In v2026.8.1

- `0038`: upstream commit `3dd18ccc8cedbd1584847ca0e56e4c783243831c`
  (PR `#130481`) takes the safer root-cause route: full-catalog workers inherit
  the exact Gateway plugin metadata generation instead of reconstructing a
  different one. The pristine v2026.8.1 metadata-scope matrix passes for
  Gateway, activation, and workspace-free discovery. The old owner-replacement
  backport no longer triggers and would duplicate the new ownership model.
- `0040`: upstream commits `12e52a1c40e0` (PR `#128970`) and
  `72450920f39d` (PR `#129792`) allow settled replay-unsafe mid-turn precheck
  overflows to reach current-transcript compaction while keeping every
  replaying recovery branch fenced. The pristine regression covers settled
  ordinary tools and parked Code Mode work.

## Dropped In bcaec0cf145

- `0033`: OpenClaw now contains commit
  `b550c140c7ee21a8a297d089f09be84e9e4b2541` (PR `#120722`), which avoids
  degrading the baseline `legacy` context engine to itself.

## Dropped In 1609ae9b624

- `0007`: startup model prewarm now publishes the configured static runtime
  snapshots directly, without the old synchronous provider discovery. Keeping
  the deferred patch would move required model publication after chat metadata
  refresh and make Gateway startup fail with an unavailable metadata owner.
- `0031`: OpenClaw now contains commit
  `718e9c88204772c496e8f625cd63be8106cfa106` (PR `#116610`), which ignores
  wildcard route bindings and invalid account candidates during legacy pairing
  migration.

## Dropped In v2026.6.11

- `0005`: OpenClaw now owns system prompts through
  `AgentSession.setBaseSystemPrompt()` and reapplies them through the runner.
- `0006`: upstream proxy/fetch handling now preserves multipart FormData across
  dispatcher realms (`b9c23547ee` and follow-up normalization).
- `0008`: the Pi registry validation path was replaced by OpenClaw's internal
  agent model registry, so the synthetic API-key shim no longer applies.
- `0013`: plugin skill publishing now uses Windows junctions natively and has
  broader generated-entry cleanup tests.
- `0020`: Feishu CardKit lifecycle and full-content preservation fixes
  `f436b4310a` and `1f1ce8a1fe` are included.
- `0021`: full quoted-card reads from `1db8ab3734221925ffe3af06a73d710fe8fdfdce`
  are included.
- `0024`: buffer-verified ZIP support from `d6881962a3` is included.
- `0025`: direct block-media deduplication fixes `9922da3965` and `41000143a1`
  are included.

Earlier dropped patches remain documented in git history.

## Dropped In v2026.7.2-beta.7

- `0011`: upstream now pins channel registries independently from active and
  session-extension registries, with regression coverage for scoped tool
  discovery churn.
- `0018`: upstream now pins the startup session-extension registry and covers
  `sessions.pluginPatch` across later active-registry churn.
- `0022`: upstream commit `55fa22b482a7c6b8163f47590047c34b0dcd7382`
  (OpenClaw #101392) is included.
- `0026`: upstream commits `826c84ea19429ece853d62aba5b674cae90f5824`
  (PR #98835) and `101b601df8acb9139dedc6070081b993dcd5fccb`
  (PR #105754) include identity-only reply-session CAS and bounded,
  abort-aware initialization retries.
