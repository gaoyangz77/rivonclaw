// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TestWorkspaceTab } from "../../test/workspace-tab.js";
import { useWorkspaceTab, useWorkspaceViewId, useWorkspaceViewParam } from "./workspace-tab-context.js";

const TABS = ["overview", "details"] as const;

function Page() {
  const { view } = useWorkspaceTab();
  const [tab, setTab] = useWorkspaceViewParam("view", TABS, "overview");
  const [item, openItem] = useWorkspaceViewId("item");
  return (
    <>
      <output data-testid="state">{`${tab}|${item ?? "none"}|${JSON.stringify(view)}`}</output>
      <button onClick={() => setTab("details")}>details</button>
      <button onClick={() => setTab("overview")}>overview</button>
      <button onClick={() => openItem("i1")}>open</button>
      <button onClick={() => openItem(null)}>close</button>
    </>
  );
}

const state = () => screen.getByTestId("state").textContent;
const renderPage = (initialView: Record<string, string> = {}) =>
  render(
    <TestWorkspaceTab initialView={initialView}>
      <Page />
    </TestWorkspaceTab>,
  );

afterEach(cleanup);

describe("a page's view in its address", () => {
  it("starts on the default view with nothing open, and keeps the default out of the address", () => {
    renderPage();
    expect(state()).toBe("overview|none|{}");

    fireEvent.click(screen.getByText("details"));
    expect(state()).toBe('details|none|{"view":"details"}');
    fireEvent.click(screen.getByText("overview"));
    expect(state()).toBe("overview|none|{}");
  });

  it("opens and closes an item without touching the page's other parameters", () => {
    renderPage({ view: "details" });
    fireEvent.click(screen.getByText("open"));
    expect(state()).toBe('details|i1|{"view":"details","item":"i1"}');
    fireEvent.click(screen.getByText("overview"));
    expect(state()).toBe('overview|i1|{"item":"i1"}');
    fireEvent.click(screen.getByText("close"));
    expect(state()).toBe("overview|none|{}");
  });

  it("reads a view the page does not know as the default (a stale or hand-edited link)", () => {
    renderPage({ view: "removed-tab", item: "i9" });
    expect(state()).toBe('overview|i9|{"view":"removed-tab","item":"i9"}');
  });
});
