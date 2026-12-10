import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { createServer, createServerModuleRunner, type Plugin } from "vite";

/**
 * One JS chunk per Panel language.
 *
 * Panel text is written with all eight languages side by side: each
 * `src/i18n/*-translations.ts` file exports `{ en, zh, de, ... }`, and
 * `src/i18n/locales/<code>.ts` merges the base file and every overlay into one
 * resource with `buildTranslation()`. Shipping those modules as they are puts
 * every language into the chunk the active language loads, because the overlay
 * modules are shared by all eight locale entries.
 *
 * `src/i18n/index.ts` therefore loads `virtual:panel-locale/<code>`:
 *
 * - `vite build`: this plugin runs `locales/<code>.ts` once at build time and
 *   emits the finished resource as JSON, so each language is a self-contained
 *   chunk holding only its own text.
 * - dev server and vitest: the virtual module re-exports `locales/<code>.ts`
 *   unchanged, so edits apply live and tests run the real merge code.
 *
 * The authoring format (all languages in one file, key parity enforced by
 * `src/i18n/languages.test.ts`) does not change.
 */

const VIRTUAL_PREFIX = "virtual:panel-locale/";
const RESOLVED_PREFIX = "\0panel-locale:";

interface LocaleModule {
  buildTranslation: () => unknown;
}

function assertJsonResource(value: unknown, path: string): void {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return;
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertJsonResource(item, `${path}[${index}]`));
    return;
  }
  if (value !== null && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    for (const [key, item] of Object.entries(value)) assertJsonResource(item, `${path}.${key}`);
    return;
  }
  throw new Error(
    `Panel locale resource holds a value that cannot be shipped as JSON at ${path} (${typeof value})`,
  );
}

/** Runs every `locales/<code>.ts` in one module graph and returns its JSON text. */
export async function compileLocales(
  root: string,
  localeCodes: readonly string[],
): Promise<Map<string, string>> {
  const server = await createServer({
    configFile: false,
    root,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
  try {
    const compiled = new Map<string, string>();
    for (const code of localeCodes) {
      const mod = (await runner.import(
        resolve(root, `src/i18n/locales/${code}.ts`),
      )) as LocaleModule;
      const resource = mod.buildTranslation();
      assertJsonResource(resource, code);
      compiled.set(code, JSON.stringify(resource));
    }
    return compiled;
  } finally {
    await runner.close();
    await server.close();
  }
}

export function panelLocaleBundles(localeCodes: readonly string[]): Plugin {
  let root = process.cwd();
  let isBuild = false;
  let compiled: Promise<Map<string, string>> | null = null;

  return {
    name: "panel-locale-bundles",
    configResolved(config) {
      root = config.root;
      isBuild = config.command === "build";
    },
    buildStart() {
      // Recompile on every build so `vite build --watch` never serves stale text.
      compiled = null;
    },
    resolveId(id) {
      if (!id.startsWith(VIRTUAL_PREFIX)) return null;
      const code = id.slice(VIRTUAL_PREFIX.length);
      if (!localeCodes.includes(code)) {
        throw new Error(`Unknown Panel locale "${code}" in ${id}`);
      }
      return `${RESOLVED_PREFIX}${code}`;
    },
    async load(id) {
      if (!id.startsWith(RESOLVED_PREFIX)) return null;
      const code = id.slice(RESOLVED_PREFIX.length);
      const source = resolve(root, `src/i18n/locales/${code}.ts`);
      if (!isBuild) {
        return `export { buildTranslation } from ${JSON.stringify(source)};\n`;
      }
      const i18nDir = resolve(root, "src/i18n");
      for (const dir of [i18nDir, resolve(i18nDir, "locales")]) {
        for (const file of readdirSync(dir)) {
          if (file.endsWith(".ts") && !file.endsWith(".test.ts")) this.addWatchFile(resolve(dir, file));
        }
      }
      compiled ??= compileLocales(root, localeCodes);
      const json = (await compiled).get(code);
      if (json === undefined) throw new Error(`Panel locale "${code}" was not compiled`);
      // A JSON string literal parses faster than the same object as a JS literal.
      return [
        `const json = ${JSON.stringify(json)};`,
        "export function buildTranslation() {",
        "  return JSON.parse(json);",
        "}",
        "",
      ].join("\n");
    },
  };
}
