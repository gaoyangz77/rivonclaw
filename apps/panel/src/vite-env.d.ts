/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "web" in the browser build (`vite build --mode web`); unset in the Desktop build. */
  readonly VITE_PANEL_HOST?: "web";
  /** "0" turns the open-pages tab strip off (the web build sets it, ADR-140). Unset or any other value keeps it. */
  readonly VITE_WORKSPACE_TABS?: string;
  /** "1" turns on the backend chat page in the web build (the backend must run with AGENT_CHAT_ENABLED). Off by default. */
  readonly VITE_AGENT_CHAT?: string;
  /** "1" turns on the backend channels page in the web build (the backend must run with AGENT_CHANNELS_ENABLED). Off by default. */
  readonly VITE_AGENT_CHANNELS?: string;
  /** "1" turns on the scheduled tasks page in the web build (the backend must run with AGENT_SCHEDULED_TASKS_ENABLED). Off by default. */
  readonly VITE_AGENT_SCHEDULED_TASKS?: string;
}

/** One Panel language, compiled into its own chunk by `vite-locale-bundles.ts`. */
declare module "virtual:panel-locale/*" {
  export function buildTranslation(): object;
}

/** Id of this Panel build, `<commit>.<UTC build time>`; `vite.config.ts` defines it and the web build writes it to `panel-release.json`. */
declare const __PANEL_RELEASE_ID__: string;
