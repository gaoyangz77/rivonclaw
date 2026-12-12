import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { MotionGlobalConfig } from "motion/react";
import i18n from "../src/i18n/index.js";
import { LANGUAGE_RESOURCES } from "../src/i18n/languages.js";
import { installHost } from "../src/host/index.js";
import { createDesktopHost } from "../src/host/desktop/desktop-host.js";

for (const [code, bundle] of Object.entries(LANGUAGE_RESOURCES)) {
  if (!i18n.hasResourceBundle(code, "translation")) {
    i18n.addResourceBundle(code, "translation", bundle.translation, true, true);
  }
}

/**
 * Unmount every tree React Testing Library rendered, after every test.
 *
 * RTL registers this itself, but only `if (typeof afterEach === "function")` -
 * i.e. only when the runner installs globals. This project runs with Vitest's
 * default `globals: false` and every test imports `describe`/`it` explicitly,
 * so that check fails and RTL's auto-cleanup never registers. Without it no
 * component in the suite is ever unmounted, so no `useEffect` cleanup ever
 * runs: 74 cleanup closures across 45 component files are dead code under test.
 *
 * The visible symptom was an intermittent `ReferenceError: window is not
 * defined` that failed the whole run while all 887 tests passed. A tree left
 * mounted keeps its timers, `requestAnimationFrame` callbacks and `window`
 * listeners alive (TkTooltip holds all three while open), and when Vitest tore
 * the worker's jsdom down, whichever callback was still pending dereferenced a
 * `window` that no longer existed. The blamed test file was wherever the run
 * happened to be, which is why the attribution drifted between files.
 *
 * Registering it explicitly is also the honest form: the suite does not rely on
 * globals anywhere else, so it should not rely on them here either.
 */
afterEach(cleanup);

/**
 * No rendered element carries a native `title` attribute.
 *
 * The browser draws that bubble itself, so the Panel's tips are the design system's portal tooltip
 * (README 6.8). `native-title` in `scripts/check-panel-architecture.mjs` catches a literal `title=`
 * on a DOM tag; this catches the rest, a `title` that reaches the DOM through a component's
 * `{...props}`. An iframe's `title` is its accessible name, not a tip, and is allowed.
 *
 * Registered after `cleanup`, so with Vitest's stacked hooks it runs first, while the tree of the
 * test that just ended is still mounted.
 */
afterEach(() => {
  if (typeof document === "undefined") return;
  const offenders = [...document.querySelectorAll("[title]")].filter(
    (element) => element.tagName !== "IFRAME" && !(element instanceof SVGElement),
  );
  if (offenders.length === 0) return;
  const described = offenders
    .slice(0, 5)
    .map((element) => `<${element.tagName.toLowerCase()} class="${element.getAttribute("class") ?? ""}" title="${element.getAttribute("title")}">`)
    .join(", ");
  throw new Error(
    `Rendered a native title attribute (the browser's own tooltip): ${described}. Use TkHoverTip, TkTooltip or useTkTooltip.`,
  );
});

/**
 * Motion animations finish at once under test.
 *
 * The design-system motion primitives (shared tab indicators, presence transitions, the toast
 * stack) animate in a browser. Tests click and assert synchronously - a toast closed, a step
 * replaced - and jsdom has no layout to measure, so an exit animation that waits on frames would
 * leave the old element in the document and make every such assertion flaky. Skipping animations
 * makes each one jump to its end state, so the suite tests behaviour, not timing.
 */
MotionGlobalConfig.skipAnimations = true;

/**
 * jsdom lacks APIs the Panel legitimately uses in a browser.
 *
 * `EventSource` is one: the Panel opens exactly one to Desktop's `/api/events`
 * stream, and any component that subscribes through `panelEventBus` will
 * construct it on mount. Stubbing it here rather than in the production bus
 * keeps the bus honest - it should fail loudly in a real browser that cannot
 * open the stream, and only the test environment needs the stand-in.
 *
 * The stub never emits. A test that needs events builds its own stream with
 * `createDesktopEventStream(fakeFactory)`, or installs its own host.
 */
class StubEventSource {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 2;

  readyState = StubEventSource.OPEN;
  onerror: ((this: EventSource, ev: Event) => unknown) | null = null;
  onmessage: ((this: EventSource, ev: MessageEvent) => unknown) | null = null;
  onopen: ((this: EventSource, ev: Event) => unknown) | null = null;

  constructor(readonly url: string) {}

  addEventListener(): void {}
  removeEventListener(): void {}
  dispatchEvent(): boolean {
    return false;
  }
  close(): void {
    this.readyState = StubEventSource.CLOSED;
  }
}

if (typeof globalThis.EventSource === "undefined") {
  (globalThis as { EventSource?: unknown }).EventSource =
    StubEventSource as unknown as typeof EventSource;
}

// Resize notifications require browser layout. Tests with geometry assertions
// provide their own observer and rects; ordinary rendering needs this stand-in.
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class implements ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// Node 25 exposes a stub `globalThis.localStorage` without `--localstorage-file`,
// which leaves `window.localStorage.clear` undefined under Vitest + jsdom.
if (typeof window !== "undefined" && typeof window.localStorage?.clear !== "function") {
  const store = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, "localStorage", { value: storage, configurable: true });
  Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
}

// Every Panel module reaches transport, events and auth through the installed
// host. Tests run against the Desktop host; its event stream opens no
// connection until something subscribes, and then only the stub above.
installHost(createDesktopHost());
