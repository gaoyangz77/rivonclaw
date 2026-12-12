import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runInAction } from "mobx";

const store = vi.hoisted(() => ({ outdated: false }));
vi.mock("../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({
    get panelReleaseOutdated() {
      return store.outdated;
    },
  }),
}));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

import { PanelReleaseBanner } from "./PanelReleaseBanner.js";

afterEach(() => {
  cleanup();
  store.outdated = false;
});

describe("PanelReleaseBanner", () => {
  it("shows nothing while the served build is this one", () => {
    render(<PanelReleaseBanner />);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("shows the bar with a reload button and no close button when another build is served", () => {
    runInAction(() => {
      store.outdated = true;
    });
    const reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload });
    render(<PanelReleaseBanner />);
    const bar = screen.getByRole("status");
    expect(bar.textContent).toContain("update.panelReleaseLead");
    expect(bar.textContent).toContain("update.panelReleaseBody");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "update.panelReleaseReload" }));
    expect(reload).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});
