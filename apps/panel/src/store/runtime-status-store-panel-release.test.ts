import { describe, expect, it } from "vitest";
import { runtimeStatusStore } from "./runtime-status-store.js";
import { OWN_PANEL_RELEASE_ID } from "../host/web/panel-release.js";

describe("served Panel build in the runtime status store", () => {
  it("is outdated only once a build other than this one is served", () => {
    expect(runtimeStatusStore.panelReleaseOutdated).toBe(false);
    runtimeStatusStore.setServedPanelReleaseId(OWN_PANEL_RELEASE_ID);
    expect(runtimeStatusStore.panelReleaseOutdated).toBe(false);
    runtimeStatusStore.setServedPanelReleaseId("other.20261212T000000Z");
    expect(runtimeStatusStore.panelReleaseOutdated).toBe(true);
    runtimeStatusStore.setServedPanelReleaseId(OWN_PANEL_RELEASE_ID);
    expect(runtimeStatusStore.panelReleaseOutdated).toBe(false);
  });
});
