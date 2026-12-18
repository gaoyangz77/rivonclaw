import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { DEFAULT_PANEL_DEV_PORT, DEFAULTS } from "@rivonclaw/core";
import { SUPPORTED_LANGUAGE_CODES } from "./src/i18n/meta.js";
import { panelChangelogFile } from "./vite-changelog.js";
import { panelLocaleBundles } from "./vite-locale-bundles.js";

// The browser build ships its own V3 web brand mark rather than Desktop's
// installer artwork and office assets in `../desktop/build`.
const WEB_PUBLIC_FILES: Record<string, string> = {
  "brand-mark.svg": "src/assets/brand/tk-mark-light.svg",
};

// On app.tkcopilot.com the page uses the website's brand favicons, which nginx
// serves from the server/web build at these root paths (same files as www).
const desktopIconLink = (base: string) => `<link rel="icon" href="${base}icon.ico" />`;
const WEB_ICON_LINKS = [
  '<link rel="icon" href="/favicon.ico" sizes="32x32" />',
  '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png" />',
].join("\n    ");

// `pnpm dev:web` (scripts/dev-web.mjs) serves the Panel and server/web on one
// origin, and both are Vite dev servers whose module URLs (`/@vite/client`,
// `/node_modules/.vite/…`, `/src/…`) would collide. The Panel's dev server
// therefore lives under this prefix; the dev proxy sends page navigations there.
const WEB_DEV_BASE = "/__panel/";
const WEB_DEV_DEFAULT_PORT = 5192;

function webPublicFiles(): Plugin {
  let base = "/";
  return {
    name: "web-public-files",
    configResolved(config) {
      base = config.base;
    },
    // `publicDir` is off in the web build, so serve the same files by hand in dev.
    configureServer(server) {
      // Registered before Vite's own base handling, so the dev base is still on the URL.
      const { base: devBase } = server.config;
      server.middlewares.use((req, res, next) => {
        const entry = Object.entries(WEB_PUBLIC_FILES).find(
          ([file]) => req.url?.split("?")[0] === `${devBase}${file}`,
        );
        if (!entry) return next();
        const [, sourcePath] = entry;
        res.setHeader("Content-Type", "image/svg+xml");
        res.end(readFileSync(resolve(__dirname, sourcePath)));
      });
    },
    // After Vite's own pass, which prefixes the dev base onto the icon's href.
    transformIndexHtml: {
      order: "post",
      handler(html: string) {
        const link = desktopIconLink(base);
        if (!html.includes(link)) {
          throw new Error("index.html no longer has the Desktop icon link the web build replaces");
        }
        return html.replace(link, WEB_ICON_LINKS);
      },
    },
    generateBundle() {
      for (const [name, sourcePath] of Object.entries(WEB_PUBLIC_FILES)) {
        this.emitFile({
          type: "asset",
          fileName: name,
          source: readFileSync(resolve(__dirname, sourcePath)),
        });
      }
    },
  };
}

/**
 * The id of a web build: `<root repo HEAD, 12 hex>.<UTC build time YYYYMMDDTHHMMSSZ>`. It names the
 * artifact, not a channel: a preview build is promoted to production unchanged. The release script
 * publishes the id it reads from `panel-release.json`, so the bundle and that file must share it.
 */
function newPanelReleaseId(): string {
  const commit = execFileSync("git", ["rev-parse", "--short=12", "HEAD"], {
    cwd: __dirname,
    encoding: "utf8",
  }).trim();
  const builtAt = new Date().toISOString().replace(/\.\d+Z$/, "Z").replace(/[-:]/g, "");
  const id = `${commit}.${builtAt}`;
  if (!/^[0-9A-Za-z._-]{1,80}$/.test(id)) throw new Error(`Unusable Panel release id: ${id}`);
  return id;
}

/** Writes `panel-release.json` (`{"releaseId": ...}`) next to the web build, for the release script. */
function panelReleaseFile(releaseId: string): Plugin {
  return {
    name: "panel-release-file",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "panel-release.json",
        source: `${JSON.stringify({ releaseId })}\n`,
      });
    },
  };
}

function packageNameFromId(id: string): string | null {
  const normalized = id.replace(/\\/g, "/");
  const marker = "/node_modules/";
  const lastIdx = normalized.lastIndexOf(marker);
  if (lastIdx === -1) return null;
  const rest = normalized.slice(lastIdx + marker.length);
  if (rest.startsWith("@")) {
    const parts = rest.split("/");
    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : null;
  }
  return rest.split("/")[0] ?? null;
}

function vendorManualChunks(id: string): string | undefined {
  const pkg = packageNameFromId(id);
  if (!pkg) return undefined;
  if (pkg === "react" || pkg === "react-dom" || pkg === "scheduler") return "vendor-react";
  if (pkg === "@apollo/client" || pkg === "graphql" || pkg === "graphql-ws") {
    return "vendor-apollo";
  }
  if (pkg === "mobx" || pkg === "mobx-react-lite" || pkg === "mobx-state-tree") {
    return "vendor-mobx";
  }
  if (pkg === "recharts") return "vendor-recharts";
  if (pkg.startsWith("@radix-ui/")) return "vendor-radix";
  if (pkg === "i18next" || pkg === "react-i18next") return "vendor-i18n";
  return undefined;
}

export default defineConfig(({ mode, command }) => {
  const web = mode === "web";
  const webDev = web && command === "serve";
  const webBuild = web && command === "build";
  // One id per build, shared by the bundle and `panel-release.json`. Dev server, tests and the
  // Desktop build never publish a release, and the check is off on their hosts anyway.
  const panelReleaseId = webBuild ? newPanelReleaseId() : "dev";
  return {
  define: { __PANEL_RELEASE_ID__: JSON.stringify(panelReleaseId) },
  base: webDev ? WEB_DEV_BASE : "/",
  plugins: web
    ? [
        react(),
        panelLocaleBundles(SUPPORTED_LANGUAGE_CODES),
        webPublicFiles(),
        ...(webBuild
          ? [panelReleaseFile(panelReleaseId), panelChangelogFile(resolve(__dirname, "changelog"))]
          : []),
      ]
    : [react(), panelLocaleBundles(SUPPORTED_LANGUAGE_CODES)],
  publicDir: web ? false : "../desktop/build",
  server: web
    ? {
        port: Number(process.env.PANEL_WEB_DEV_PORT ?? WEB_DEV_DEFAULT_PORT),
        strictPort: true,
      }
    : {
        port: DEFAULT_PANEL_DEV_PORT,
        strictPort: true,
        proxy: {
          "/api": {
            target: `http://127.0.0.1:${DEFAULTS.ports.panelDevBackend}`,
            changeOrigin: true,
          },
        },
      },
  build: {
    outDir: web ? "dist-web" : "dist",
    rollupOptions: {
      output: {
        manualChunks: vendorManualChunks,
      },
    },
  },
  test: {
    environment: "jsdom",
    // jsdom has no EventSource; the Panel opens one for Desktop's event stream.
    setupFiles: ["./test/setup-dom.ts"],
    exclude: [
      "**/node_modules/**",
    ],
  },
};
});
