<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/panel/src/assets/brand/tk-copilot-wordmark-dark.svg">
    <img src="apps/panel/src/assets/brand/tk-copilot-wordmark-light.svg" width="360" alt="TK Copilot">
  </picture>
</p>

<p align="center">
  English | <a href="README.zh-CN.md">中文</a>
</p>

# TK Copilot

TK Copilot (TK匠) is an AI operations product for TikTok Shop sellers. A seller
connects their shops, and the AI does the daily work: it answers buyers, works
with creators (affiliates), and analyses shops, ads and inventory. The seller and
their staff review that work and step in where a person is needed.

- App: <https://app.tkcopilot.com>
- Website: <https://www.tkcopilot.com>

TK Copilot is a web app. The AI runs on the TK Copilot backend, so it keeps
working when nobody has the page open.

## What This Repository Holds

This repository holds the **Panel**, the React front end sellers use at
`app.tkcopilot.com`, plus the shared packages it builds on.

The backend, the website and the data pipelines live in separate private
repositories and are not part of this one.

The project began as **RivonClaw** (earlier EasyClaw), an Electron desktop app
around the [OpenClaw](https://github.com/openclaw/openclaw) agent runtime. That
is why the packages are named `@rivonclaw/*`. The desktop app was retired on
2026-12-10. Its code is still here as legacy: it is not developed further, and
new features are built for the web only.

| Path                                                                                                 | What it is                                                                                                                                                                        |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/panel/`                                                                                        | The Panel (React 19, Vite, MobX-State-Tree). It is built for the web with `build:web`. `src/host/web/` connects it to the backend; `src/host/desktop/` is the legacy desktop host |
| `packages/core/`                                                                                     | Shared types, MST models, the generated GraphQL types and the GraphQL ingestion the Panel uses                                                                                    |
| `packages/scene-contract/`, `packages/pixel-agents-bridge/`                                          | The animated office scene in the Panel                                                                                                                                            |
| `apps/desktop/`                                                                                      | Legacy: the retired Electron app                                                                                                                                                  |
| `packages/{gateway,storage,secrets,proxy-router,stt,telemetry,updater,logger,device-id,plugin-sdk}/` | Legacy: libraries used only by the desktop app                                                                                                                                    |
| `extensions/`                                                                                        | Legacy: OpenClaw plugins for the desktop app                                                                                                                                      |
| `vendor-patches/openclaw/`                                                                           | Legacy: patches the desktop build applied to OpenClaw                                                                                                                             |
| `scripts/`                                                                                           | Build, check and local-development scripts                                                                                                                                        |

## How the Panel Talks to the Backend

- **Requests.** GraphQL over HTTPS, with a bearer access token. Each result is
  written into the Panel's MobX-State-Tree store, which pages render from.
- **Live updates.** GraphQL subscriptions over WebSocket (graphql-ws).
- **Sign-in.** The token is kept in memory, with an HttpOnly refresh cookie.
- **Types.** The backend owns the GraphQL schema, and `packages/core/src/generated/graphql.ts`
  is generated from it. Do not edit that file by hand.

## Development

Requirements: Node.js `>=24.16.0 <25` or `>=26.1.0`, pnpm `10.6.2`.

```bash
pnpm install
```

`postinstall` also prepares Electron and builds `better-sqlite3` for both Node.js
and Electron (`scripts/rebuild-native.cjs`), because legacy code and tests still
load it. Do not run `electron-rebuild` yourself.

Build the Panel for the web:

```bash
pnpm --filter "@rivonclaw/panel^..." build
```

```bash
pnpm --filter @rivonclaw/panel build:web
```

Test and check the Panel:

```bash
pnpm --filter @rivonclaw/panel test
```

```bash
pnpm --filter @rivonclaw/panel lint
```

`lint` includes the Panel architecture and CSS checks (`scripts/check-panel-architecture.mjs`).
A few Panel tests check queries against the backend schema at
`../../server/backend/schema.graphql`. They need the backend repository checked
out at `server/`.

To run the Panel in a browser with hot reload, use `pnpm dev:web`. It serves
everything on one origin, `http://app.localhost:5190`, and needs a backend:

```bash
pnpm dev:web -- --backend local
```

`--backend local` expects a backend at `http://localhost:4100`.

Without `--backend`, it uses a local mock backend checked out at `mock-cloud/`.
The mock backend and the sign-in pages (`server/web`) are private repositories.

Repository-wide commands:

```bash
pnpm build
```

```bash
pnpm test
```

```bash
pnpm lint
```

```bash
pnpm format
```

## Panel Rules

- Every page is in `apps/panel/src/pages/<feature>/` and is registered in
  `apps/panel/src/routes.tsx`. Features do not import from each other.
- Styling uses the design system in `apps/panel/src/components/design-system/`.
  Do not use inline styles or hard-coded colours.
- Every user-visible string is added in all eight locales (en, zh, de, es, fr,
  id, it, th). `apps/panel/src/i18n/languages.test.ts` checks this.

## License

Proprietary. See [LICENSE](LICENSE). Third-party components keep their own
licenses.
