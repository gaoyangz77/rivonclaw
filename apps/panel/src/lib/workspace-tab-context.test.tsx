// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { act } from "@testing-library/react";
import { observable, runInAction } from "mobx";
import { observer } from "mobx-react-lite";
import { TestWorkspaceTab } from "../../test/workspace-tab.js";
import { useState } from "react";
import {
  useLoadedRowInAddress,
  useStoreViewInAddress,
  useWorkspaceTab,
  useWorkspaceViewId,
  useWorkspaceViewParam,
} from "./workspace-tab-context.js";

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
      <button
        onClick={() => {
          setTab("details");
          openItem("i2");
        }}
      >
        both
      </button>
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

describe("two writes in one tick", () => {
  it("keeps both: the second starts from the first, not from the view the render saw", () => {
    renderPage();
    fireEvent.click(screen.getByText("both"));
    expect(state()).toBe('details|i2|{"view":"details","item":"i2"}');
  });
});

describe("a store-held view in the address", () => {
  function setup(initialView: Record<string, string>) {
    const store = observable({ tab: "all", open: null as string | null, loaded: false, rows: ["r1"] });
    const seen: Array<Record<string, string>> = [];
    const StorePage = observer(function StorePage() {
      useStoreViewInAddress({
        current: () => ({ view: store.tab === "all" ? null : store.tab, item: store.open }),
        apply: (linked) => {
          if (linked.view) store.tab = linked.view;
        },
        // An item can only be opened from the loaded rows.
        applyLoaded: (linked) => {
          if (linked.item && store.rows.includes(linked.item)) store.open = linked.item;
        },
        loaded: store.loaded,
      });
      return <output data-testid="store">{`${store.tab}|${store.open ?? "none"}`}</output>;
    });
    render(
      <TestWorkspaceTab initialView={initialView} onView={(view) => seen.push(view)}>
        <StorePage />
      </TestWorkspaceTab>,
    );
    return { store, address: () => seen[seen.length - 1], shown: () => screen.getByTestId("store").textContent };
  }

  it("puts the linked view into the store at once, and the linked item once the data is there", () => {
    const { store, address, shown } = setup({ view: "pending", item: "r1" });
    expect(shown()).toBe("pending|none");
    // The item the address names is still there to open: nothing has overwritten it.
    expect(address()).toEqual({ view: "pending", item: "r1" });

    act(() => runInAction(() => (store.loaded = true)));
    expect(shown()).toBe("pending|r1");
    expect(address()).toEqual({ view: "pending", item: "r1" });
  });

  it("drops an item the loaded data does not have from the address", () => {
    const { store, address, shown } = setup({ item: "gone" });
    act(() => runInAction(() => (store.loaded = true)));
    expect(shown()).toBe("all|none");
    expect(address()).toEqual({});
  });

  it("follows the store afterwards, whoever changed it", () => {
    const { store, address } = setup({});
    act(() => runInAction(() => (store.loaded = true)));
    act(() =>
      runInAction(() => {
        store.tab = "resolved";
        store.open = "r1";
      }),
    );
    expect(address()).toEqual({ view: "resolved", item: "r1" });
    act(() => runInAction(() => (store.open = null)));
    expect(address()).toEqual({ view: "resolved" });
    act(() => runInAction(() => (store.tab = "all")));
    expect(address()).toEqual({});
  });
});

describe("an item held as a loaded row", () => {
  type Row = { id: string; label: string };

  function setup(initialView: Record<string, string>) {
    const seen: Array<Record<string, string>> = [];
    let setRows!: (rows: Row[] | null) => void;
    function RowPage() {
      const [rows, updateRows] = useState<Row[] | null>(null);
      const [open, setOpen] = useState<Row | null>(null);
      setRows = updateRows;
      useLoadedRowInAddress<Row>("row", {
        open,
        idOf: (row) => row.id,
        rows: rows ?? [],
        loaded: rows !== null,
        onOpen: setOpen,
      });
      return (
        <>
          <output data-testid="row">{open?.label ?? "none"}</output>
          {(rows ?? []).map((row) => (
            <button key={row.id} onClick={() => setOpen(row)}>
              {`open ${row.id}`}
            </button>
          ))}
          <button onClick={() => setOpen(null)}>close row</button>
        </>
      );
    }
    render(
      <TestWorkspaceTab initialView={initialView} onView={(view) => seen.push(view)}>
        <RowPage />
      </TestWorkspaceTab>,
    );
    return {
      load: (rows: Row[]) => act(() => setRows(rows)),
      address: () => seen[seen.length - 1],
      shown: () => screen.getByTestId("row").textContent,
    };
  }
  const ROWS: Row[] = [
    { id: "a", label: "Row A" },
    { id: "b", label: "Row B" },
  ];

  it("opens the row a link names once the rows are loaded, keeping the id in the address meanwhile", () => {
    const { load, address, shown } = setup({ row: "b" });
    expect(shown()).toBe("none");
    expect(address()).toEqual({ row: "b" });
    load(ROWS);
    expect(shown()).toBe("Row B");
    expect(address()).toEqual({ row: "b" });
  });

  it("drops an id the loaded rows do not have", () => {
    const { load, address, shown } = setup({ row: "zzz" });
    load(ROWS);
    expect(shown()).toBe("none");
    expect(address()).toEqual({});
  });

  it("follows what the person opens and closes", () => {
    const { load, address, shown } = setup({});
    load(ROWS);
    fireEvent.click(screen.getByText("open a"));
    expect(address()).toEqual({ row: "a" });
    fireEvent.click(screen.getByText("open b"));
    expect(shown()).toBe("Row B");
    expect(address()).toEqual({ row: "b" });
    fireEvent.click(screen.getByText("close row"));
    expect(address()).toEqual({});
  });

  it("lets what the person opened first stand over the link", () => {
    const { load, address, shown } = setup({ row: "b" });
    load([ROWS[0]!]);
    // "b" was not in the first rows: gone from the address, and not opened when it shows up later.
    expect(address()).toEqual({});
    load(ROWS);
    expect(shown()).toBe("none");
  });
});
