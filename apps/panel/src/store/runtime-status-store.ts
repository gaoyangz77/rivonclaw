import { applySnapshot, applyPatch, types, type Instance, type IJsonPatch } from "mobx-state-tree";
import { RuntimeStatusStoreModel, loadAppSettings } from "@rivonclaw/core/models";
import { AppSettingsModel } from "./models/AppSettingsModel.js";
import { getHost } from "../host/index.js";
import { isOtherRelease } from "../host/web/panel-release.js";

/**
 * Panel-specific RuntimeStatusStore that overrides `appSettings` with the
 * Panel AppSettingsModel (which adds client-side save actions).
 * Follows the same override pattern as PanelRootStoreModel in entity-store.ts.
 */
const PanelRuntimeStatusStoreModel = RuntimeStatusStoreModel.props({
  appSettings: types.optional(AppSettingsModel, {}),
})
  .actions((self) => ({
    /** Web host: settings come from browser storage, not from Desktop's snapshot. */
    applyLocalSettings(settings: Record<string, string>) {
      loadAppSettings(self.appSettings, settings);
    },
  }))
  .volatile(() => ({
    /** True after the first SSE snapshot from Desktop has been applied.
     *  Pages that maintain local draft state should wait for this before
     *  seeding their form values — otherwise they lock in MST defaults. */
    snapshotReceived: false,
    /** Id of the Panel build the backend serves now (web host); "" until one is known. */
    servedPanelReleaseId: "",
  }))
  .actions((self) => ({
    markSnapshotReceived() {
      self.snapshotReceived = true;
    },
    /** The one writer of the served build: the release subscription and the stale-build check. */
    setServedPanelReleaseId(releaseId: string) {
      self.servedPanelReleaseId = releaseId;
    },
  }))
  .views((self) => ({
    /** A build other than this one is served: the open tab runs old (or, after a rollback, new) code. */
    get panelReleaseOutdated(): boolean {
      return isOtherRelease(self.servedPanelReleaseId);
    },
  }));

export type PanelRuntimeStatusStore = Omit<
  Instance<typeof PanelRuntimeStatusStoreModel>,
  "appSettings"
> & {
  readonly appSettings: Instance<typeof AppSettingsModel>;
  readonly snapshotReceived: boolean;
  readonly servedPanelReleaseId: string;
  readonly panelReleaseOutdated: boolean;
  markSnapshotReceived(): void;
  setServedPanelReleaseId(releaseId: string): void;
};

/** Singleton runtime status store for the Panel process. */
export const runtimeStatusStore = PanelRuntimeStatusStoreModel.create(
  {},
) as PanelRuntimeStatusStore;

let unsubscribeSnapshot: (() => void) | null = null;
let unsubscribePatch: (() => void) | null = null;

/**
 * Subscribe to Desktop's unified event stream for runtime-status sync.
 * Safe to call multiple times -- re-subscribes if already connected.
 *
 * On every (re)connect of the underlying shared EventSource, Desktop
 * re-emits `status-snapshot` so the store self-heals without client logic.
 */
export function connectRuntimeStatusStore(): void {
  disconnectRuntimeStatusStore();

  // A host with a local feed sends no status snapshot. The store keeps its
  // defaults (apart from settings the host applies) and is ready at once.
  if (getHost().stateFeed === "local") {
    if (!runtimeStatusStore.snapshotReceived) runtimeStatusStore.markSnapshotReceived();
    return;
  }

  unsubscribeSnapshot = getHost().events.subscribe("status-snapshot", (data) => {
    applySnapshot(runtimeStatusStore, data as Parameters<typeof applySnapshot>[1]);
    if (!runtimeStatusStore.snapshotReceived) {
      runtimeStatusStore.markSnapshotReceived();
    }
  });

  unsubscribePatch = getHost().events.subscribe("status-patch", (data) => {
    applyPatch(runtimeStatusStore, data as IJsonPatch[]);
  });
}

/**
 * Unsubscribe from the shared event stream. Call on logout or unmount.
 * Does NOT close the underlying EventSource — other subscribers may
 * still need it.
 */
export function disconnectRuntimeStatusStore(): void {
  if (unsubscribeSnapshot) {
    unsubscribeSnapshot();
    unsubscribeSnapshot = null;
  }
  if (unsubscribePatch) {
    unsubscribePatch();
    unsubscribePatch = null;
  }
}
