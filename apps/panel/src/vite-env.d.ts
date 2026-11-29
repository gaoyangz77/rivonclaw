/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "web" in the browser build (`vite build --mode web`); unset in the Desktop build. */
  readonly VITE_PANEL_HOST?: "web";
  /** "1" turns on the backend chat page in the web build (the backend must run with AGENT_CHAT_ENABLED). Off by default. */
  readonly VITE_AGENT_CHAT?: string;
  /** "1" turns on the backend channels page in the web build (the backend must run with AGENT_CHANNELS_ENABLED). Off by default. */
  readonly VITE_AGENT_CHANNELS?: string;
  /** "1" turns on the scheduled tasks page in the web build (the backend must run with AGENT_SCHEDULED_TASKS_ENABLED). Off by default. */
  readonly VITE_AGENT_SCHEDULED_TASKS?: string;
}
