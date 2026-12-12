// @vitest-environment jsdom

import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  TkButton,
  TkComposer,
  TkAlert,
  TkBadge,
  TkChoiceSelect,
  TkField,
  TkFormGroup,
  TkFormRow,
  TkFormStack,
  TkMetric,
  TkEmptyState,
  TkLoadingState,
  TkIconButton,
  TkInteractiveTableRow,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkSection,
  TkSegmented,
  TkSelect,
  TkSwitch,
  TkSwitchControl,
  TkTableFrame,
  TkTabs,
  TkToolbar,
} from "./Primitives.js";

afterEach(cleanup);

describe("design-system primitives", () => {
  it("keeps compact toolbar fields labelled without a visible label row", () => {
    render(<TkField label="Creator search" hideLabel type="search" />);
    expect(screen.getByRole("searchbox", { name: "Creator search" })).toBeTruthy();
    expect(screen.getByText("Creator search").className).toContain("tk-v1-label-hidden");
  });
  it("provides the shared page hierarchy without wrapping actions in another surface", () => {
    render(
      <TkPageFrame data-tutorial-id="campaign-page">
        <TkPageHeader
          eyebrow="Affiliate acquisition"
          title="Creator campaigns"
          description="Build a predictable outreach loop."
          actions={<button type="button">Refresh</button>}
        />
      </TkPageFrame>,
    );

    const page = document.querySelector("[data-tutorial-id='campaign-page']");
    expect(page?.classList.contains("tk-v1-page")).toBe(true);
    expect(screen.getByRole("heading", { level: 1, name: "Creator campaigns" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Refresh" }).parentElement?.className).toContain(
      "tk-v1-page-actions",
    );
  });

  it("marks bounded workspaces explicitly so they can own internal scrolling", () => {
    render(
      <TkPageFrame data-testid="workspace-page" layout="workspace">
        Workspace
      </TkPageFrame>,
    );

    expect(screen.getByTestId("workspace-page").classList.contains("tk-v1-page-workspace")).toBe(
      true,
    );
  });

  it("provides reusable content, toolbar, and table layers", () => {
    render(
      <TkPanel as="section" padding="none" clip>
        <TkPanelHeader title="Campaigns" description="Current portfolio" actions="Add" />
        <TkPanelBody>Summary</TkPanelBody>
        <TkToolbar variant="open">Filters</TkToolbar>
        <TkTableFrame compact variant="embedded">
          <table>
            <tbody>
              <tr>
                <td>Campaign</td>
              </tr>
            </tbody>
          </table>
        </TkTableFrame>
        <TkPanelFooter align="end">12 campaigns</TkPanelFooter>
      </TkPanel>,
    );

    expect(document.querySelector(".tk-v1-panel-padding-none")).toBeTruthy();
    expect(document.querySelector("section.tk-v1-panel")).toBeTruthy();
    expect(document.querySelector(".tk-v1-panel-clip")).toBeTruthy();
    expect(document.querySelector(".tk-v1-panel-header")?.textContent).toContain("Campaigns");
    expect(document.querySelector(".tk-v1-panel-body")?.textContent).toContain("Summary");
    expect(document.querySelector(".tk-v1-toolbar-open")).toBeTruthy();
    expect(document.querySelector(".tk-v1-table-frame-embedded")).toBeTruthy();
    expect(document.querySelector(".tk-v1-table-compact")).toBeTruthy();
    expect(document.querySelector(".tk-v1-panel-footer")?.textContent).toContain("12 campaigns");
    expect(document.querySelector(".tk-v1-panel-footer-end")).toBeTruthy();
  });

  it("trims the inline padding of a dense table frame only on request", () => {
    render(
      <>
        <TkTableFrame compact dense data-testid="dense">
          <table />
        </TkTableFrame>
        <TkTableFrame compact data-testid="plain">
          <table />
        </TkTableFrame>
      </>,
    );
    expect(screen.getByTestId("dense").className).toContain("tk-v1-table-dense");
    expect(screen.getByTestId("plain").className).not.toContain("tk-v1-table-dense");
  });

  it("pins the last column of a table frame only on request, and composes with the sticky header", () => {
    render(
      <>
        <TkTableFrame stickyEnd stickyHeader data-testid="pinned">
          <table />
        </TkTableFrame>
        <TkTableFrame data-testid="plain">
          <table />
        </TkTableFrame>
      </>,
    );
    const pinned = screen.getByTestId("pinned").className;
    expect(pinned).toContain("tk-v1-table-sticky-end");
    expect(pinned).toContain("tk-v1-table-sticky-header");
    expect(screen.getByTestId("plain").className).not.toContain("tk-v1-table-sticky-end");
  });

  it("marks exactly the scrolling panel body, so the inset stays inside the scroll box", () => {
    const { container } = render(
      <TkPanel padding="none">
        <TkPanelBody>Static</TkPanelBody>
        <TkPanelBody scroll>Scrolling</TkPanelBody>
      </TkPanel>,
    );
    const bodies = container.querySelectorAll(".tk-v1-panel-body");
    expect(bodies).toHaveLength(2);
    expect(bodies[0].classList.contains("tk-v1-panel-body-scroll")).toBe(false);
    expect(bodies[1].classList.contains("tk-v1-panel-body-scroll")).toBe(true);
    // The body keeps its own inset class alongside the scroll class.
    expect(bodies[1].classList.contains("tk-v1-panel-body-md")).toBe(true);
  });

  it("activates interactive table rows without hijacking nested controls", () => {
    const onActivate = vi.fn();
    const onNestedAction = vi.fn();
    render(
      <TkTableFrame>
        <table>
          <tbody>
            <TkInteractiveTableRow aria-label="Open Acme" onActivate={onActivate}>
              <td>Acme</td>
              <td>
                <input aria-label="Alias" />
                <button type="button" onClick={onNestedAction}>
                  Disconnect
                </button>
              </td>
            </TkInteractiveTableRow>
          </tbody>
        </table>
      </TkTableFrame>,
    );

    const row = screen.getByRole("row", { name: "Open Acme" });
    fireEvent.click(row);
    fireEvent.keyDown(row, { key: "Enter" });
    fireEvent.keyDown(row, { key: " " });
    expect(onActivate).toHaveBeenCalledTimes(3);

    fireEvent.click(screen.getByRole("textbox", { name: "Alias" }));
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Alias" }), { key: "Enter" });
    fireEvent.click(screen.getByRole("button", { name: "Disconnect" }));
    expect(onNestedAction).toHaveBeenCalledOnce();
    expect(onActivate).toHaveBeenCalledTimes(3);
  });

  it("does not activate a row when the switch inside it is toggled", () => {
    // A switch paints a <span> track beside a visually hidden <input>, so the
    // surface a user actually clicks is not the input. `closest()` walks
    // ancestors only and would never reach the input from there, which is why
    // the primitive tags its own root instead. Clicking the input in a test
    // would pass even with the bug present - the track is the real target.
    const onActivate = vi.fn();
    const onChange = vi.fn();
    const { container } = render(
      <TkTableFrame>
        <table>
          <tbody>
            <TkInteractiveTableRow aria-label="Open nightly digest" onActivate={onActivate}>
              <td>Nightly digest</td>
              <td>
                <TkSwitchControl label="Enabled" checked={false} onChange={onChange} />
              </td>
            </TkInteractiveTableRow>
          </tbody>
        </table>
      </TkTableFrame>,
    );

    const track = container.querySelector(".tk-v1-switch-track");
    const thumb = container.querySelector(".tk-v1-switch-thumb");
    const label = container.querySelector("label.tk-v1-switch-control");
    expect(track).not.toBeNull();
    expect(thumb).not.toBeNull();
    expect(label).not.toBeNull();

    for (const surface of [track, thumb, label]) {
      fireEvent.click(surface as Element);
    }
    expect(onActivate).not.toHaveBeenCalled();

    // The row itself still activates, so the exemption is scoped, not blanket.
    fireEvent.click(screen.getByRole("row", { name: "Open nightly digest" }));
    expect(onActivate).toHaveBeenCalledOnce();

    // And the switch still toggles.
    fireEvent.click(screen.getByRole("checkbox", { name: "Enabled" }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("removes disabled interactive rows from the keyboard path", () => {
    const onActivate = vi.fn();
    render(
      <TkTableFrame>
        <table>
          <tbody>
            <TkInteractiveTableRow aria-label="Unavailable record" disabled onActivate={onActivate}>
              <td>Unavailable</td>
            </TkInteractiveTableRow>
          </tbody>
        </table>
      </TkTableFrame>,
    );

    const row = screen.getByRole("row", { name: "Unavailable record" });
    expect(row.getAttribute("tabindex")).toBeNull();
    expect(row.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(row);
    fireEvent.keyDown(row, { key: "Enter" });
    expect(onActivate).not.toHaveBeenCalled();
  });

  it("provides semantic form rhythm without page-owned spacing", () => {
    render(
      <TkFormStack gap="lg">
        <TkField label="Daily quota" />
        <TkFormGroup title="Follow-up checkpoints" description="Add up to three checkpoints.">
          <TkField label="Checkpoint 1" />
        </TkFormGroup>
      </TkFormStack>,
    );

    expect(document.querySelector(".tk-v1-form-stack-lg")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 4, name: "Follow-up checkpoints" })).toBeTruthy();
    expect(document.querySelector(".tk-v1-form-group-body")?.textContent).toContain("Checkpoint 1");
  });

  it("puts a form group's actions on its title row and can drop its divider", () => {
    render(
      <TkFormGroup
        title="Knowledge base"
        description="Shared by every shop."
        actions={<TkButton size="sm">Open</TkButton>}
        divider={false}
      >
        <TkField label="Name" />
      </TkFormGroup>,
    );
    const group = document.querySelector(".tk-v1-form-group")!;
    expect(group.getAttribute("data-divider")).toBe("false");
    const header = group.querySelector(".tk-v1-form-group-header")!;
    expect(header.hasAttribute("data-has-actions")).toBe(true);
    expect(header.querySelector(".tk-v1-form-group-heading h4")?.textContent).toBe("Knowledge base");
    expect(header.querySelector(".tk-v1-form-group-actions")?.textContent).toBe("Open");
  });

  it("keeps a plain form group's header as it was", () => {
    render(<TkFormGroup title="Plain">x</TkFormGroup>);
    const group = document.querySelector(".tk-v1-form-group")!;
    expect(group.hasAttribute("data-divider")).toBe(false);
    expect(group.querySelector(".tk-v1-form-group-header > h4")?.textContent).toBe("Plain");
    expect(group.querySelector(".tk-v1-form-group-actions")).toBeNull();
  });

  it("announces and locks a loading action", () => {
    render(<TkButton loading>Saving</TkButton>);

    const button = screen.getByRole("button", { name: "Saving" });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect((button as HTMLButtonElement).type).toBe("button");
  });

  it("keeps a loading button's content in place under the spinner, so its width holds", () => {
    const { rerender } = render(
      <TkButton leadingIcon={<svg data-testid="icon" />}>Generate link</TkButton>,
    );
    const button = screen.getByRole("button", { name: "Generate link" });
    expect(button.querySelector(".tk-v1-button-spinner")).toBeNull();

    rerender(
      <TkButton loading leadingIcon={<svg data-testid="icon" />}>
        Generate link
      </TkButton>,
    );
    // The label and the icon are still laid out (CSS fades them); the spinner sits over them.
    expect(screen.getByTestId("icon")).toBeTruthy();
    expect(button.textContent).toBe("Generate link");
    const spinner = button.querySelector(".tk-v1-button-spinner");
    expect(spinner?.getAttribute("aria-hidden")).toBe("true");
    expect(spinner?.querySelector(".tk-v1-spinner")).not.toBeNull();
    expect(button.lastElementChild).toBe(spinner);
  });

  it("keeps an icon button's icon under its loading spinner", () => {
    render(
      <TkIconButton label="Refresh" loading>
        <svg data-testid="refresh" />
      </TkIconButton>,
    );
    const button = screen.getByRole("button", { name: "Refresh" });
    expect(screen.getByTestId("refresh")).toBeTruthy();
    expect(button.querySelector(".tk-v1-button-spinner")).not.toBeNull();
  });

  it("gives icon-only actions a stable accessible control contract", () => {
    render(
      <TkIconButton label="Refresh data">
        <span aria-hidden="true">R</span>
      </TkIconButton>,
    );

    const button = screen.getByRole("button", { name: "Refresh data" });
    expect(button.className).toContain("tk-v1-icon-button");
    expect((button as HTMLButtonElement).type).toBe("button");
    expect(button.getAttribute("title")).toBe("Refresh data");
  });

  it("submits the shared composer from its action and command-enter", () => {
    const onSubmit = vi.fn();
    const onValueChange = vi.fn();
    render(
      <TkComposer
        value="Ready to send"
        onValueChange={onValueChange}
        onSubmit={onSubmit}
        submitLabel="Send"
        placeholder="Write a reply"
      />,
    );

    const input = screen.getByRole("textbox", { name: "Write a reply" });
    fireEvent.change(input, { target: { value: "Updated reply" } });
    expect(onValueChange).toHaveBeenCalledWith("Updated reply");
    fireEvent.keyDown(input, { key: "Enter", ctrlKey: true });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  it("announces dangerous notices without relying on color", () => {
    render(
      <TkAlert tone="danger" title="Could not load">
        Check the connection and retry.
      </TkAlert>,
    );

    expect(screen.getByRole("alert").textContent).toContain("Could not load");
    expect(screen.getByRole("alert").textContent).toContain("Check the connection");
  });

  it("narrows only the control when a field is given a width, and stays full width without one", () => {
    const { container } = render(
      <>
        <TkField label="Orders" width="sm" hint="Fewer than this counts as few." />
        <TkField label="Search" />
      </>,
    );
    const [narrow, full] = Array.from(container.querySelectorAll(".tk-v1-field"));
    expect(narrow.classList.contains("tk-v1-control-width-sm")).toBe(true);
    expect(Array.from(full.classList).some((name) => name.startsWith("tk-v1-control-width-"))).toBe(false);
  });

  it("associates validation copy with the field", () => {
    render(<TkField label="Daily quota" error="Quota is too high." />);

    const input = screen.getByRole("textbox", { name: "Daily quota" });
    const description = document.getElementById(input.getAttribute("aria-describedby") ?? "");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(description?.textContent).toBe("Quota is too high.");
  });

  it("supports roving keyboard navigation for tabs", () => {
    function Harness() {
      const [value, setValue] = useState("attention");
      return (
        <TkTabs
          label="Work status"
          items={[
            { id: "attention", label: "Needs attention" },
            { id: "running", label: "Running" },
            { id: "complete", label: "Complete" },
          ]}
          value={value}
          onChange={setValue}
        />
      );
    }

    render(<Harness />);
    const attention = screen.getByRole("tab", { name: "Needs attention" });
    attention.focus();
    fireEvent.keyDown(attention, { key: "ArrowRight" });

    const running = screen.getByRole("tab", { name: "Running" });
    expect(running.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(running);
  });

  it("supports rich page-navigation rails without page-local tab markup", () => {
    render(
      <TkTabs
        variant="rail"
        scrollable
        label="Team views"
        idPrefix="team-tab"
        items={[
          { id: "team", label: "Team", description: "3 operators", icon: "T" },
          { id: "safety", label: "Safety", description: "Ready", tone: "success" },
        ]}
        value="team"
        onChange={() => {}}
      />,
    );

    expect(screen.getByRole("tablist", { name: "Team views" }).className).toContain(
      "tk-v1-tabs-rail",
    );
    expect(screen.getByRole("tablist", { name: "Team views" }).className).toContain(
      "tk-v1-tabs-scrollable",
    );
    expect(screen.getByRole("tab", { name: /Team/ }).id).toBe("team-tab-team");
    expect(screen.getByRole("tab", { name: /Safety/ }).className).toContain("tk-v1-tab-success");
  });

  it("uses radio semantics and keyboard navigation for segmented view controls", () => {
    function Harness() {
      const [value, setValue] = useState("all");
      return (
        <TkSegmented
          label="Account filter"
          items={[
            { id: "all", label: "All" },
            { id: "attention", label: "Needs attention" },
          ]}
          value={value}
          onChange={setValue}
        />
      );
    }

    render(<Harness />);
    const all = screen.getByRole("radio", { name: "All" });
    all.focus();
    fireEvent.keyDown(all, { key: "ArrowRight" });

    const attention = screen.getByRole("radio", { name: "Needs attention" });
    expect(attention.getAttribute("aria-checked")).toBe("true");
    expect(document.activeElement).toBe(attention);
  });

  it("reports switch changes through its controlled API", () => {
    const onChange = vi.fn();
    render(<TkSwitch label="Show agent activity" checked={false} onChange={onChange} />);

    const checkbox = screen.getByRole("checkbox", { name: "Show agent activity" });
    expect(checkbox.closest(".tk-v1-switch-row")?.getAttribute("data-state")).toBe("unchecked");
    fireEvent.click(checkbox);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("signals a switch turned on by the person, never one that renders on", () => {
    function Controlled({ initial }: { initial: boolean }) {
      const [checked, setChecked] = useState(initial);
      return <TkSwitch label="Auto reply" checked={checked} onChange={setChecked} />;
    }
    const track = () => document.querySelector(".tk-v1-switch-track")!;

    const { unmount } = render(<Controlled initial />);
    expect(track().hasAttribute("data-signal")).toBe(false);
    const checkbox = screen.getByRole("checkbox", { name: "Auto reply" });
    fireEvent.click(checkbox);
    expect(track().getAttribute("data-state")).toBe("unchecked");
    expect(track().hasAttribute("data-signal")).toBe(false);
    fireEvent.click(checkbox);
    expect(track().hasAttribute("data-signal")).toBe(true);
    unmount();

    render(<Controlled initial={false} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Auto reply" }));
    expect(track().hasAttribute("data-signal")).toBe(true);
  });

  it("wraps native select with a styled chevron shell while preserving combobox semantics", () => {
    const onChange = vi.fn();
    render(
      <TkSelect label="Timezone" value="utc" onChange={(event) => onChange(event.target.value)}>
        <option value="utc">UTC</option>
        <option value="shanghai">Asia/Shanghai</option>
      </TkSelect>,
    );

    const select = screen.getByRole("combobox", { name: "Timezone" });
    expect(
      select.closest(".tk-v1-select-shell")?.querySelector(".tk-v1-select-chevron"),
    ).toBeTruthy();
    fireEvent.change(select, { target: { value: "shanghai" } });
    expect(onChange).toHaveBeenCalledWith("shanghai");
  });

  it("locks disabled switches without losing their accessible label", () => {
    render(
      <TkSwitch
        label="Privacy mode"
        description="Hide sensitive values."
        checked={false}
        onChange={() => {}}
        disabled
      />,
    );

    const input = screen.getByRole("checkbox", { name: /Privacy mode/ });
    expect((input as HTMLInputElement).disabled).toBe(true);
  });

  it("provides a compact shared switch for composite rows", () => {
    const onChange = vi.fn();
    render(<TkSwitchControl label="Enable campaign" checked={false} onChange={onChange} />);

    fireEvent.click(screen.getByRole("checkbox", { name: "Enable campaign" }));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(document.querySelector(".tk-v1-switch-control")).toBeTruthy();
  });

  it("associates choice-select guidance with its trigger", () => {
    render(
      <TkChoiceSelect
        label="Browser mode"
        value="standalone"
        onChange={() => {}}
        options={[{ value: "standalone", label: "Standalone" }]}
        hint="Controls browser access."
      />,
    );

    const trigger = screen.getByRole("button", { name: "Browser mode" });
    const hint = document.getElementById(trigger.getAttribute("aria-describedby") ?? "");
    expect(hint?.textContent).toBe("Controls browser access.");
  });

  it("puts a help tip after a choice-select label without renaming the trigger", () => {
    render(
      <TkChoiceSelect
        label="Source"
        labelInfo={"One: first.\nTwo: second."}
        value=""
        onChange={() => {}}
        options={[{ value: "", label: "Any" }]}
      />,
    );
    expect(screen.getByRole("button", { name: "Source" })).toBeTruthy();
    const tip = screen.getByRole("button", { name: "One: first.\nTwo: second." });
    expect(tip.previousElementSibling?.textContent).toBe("Source");
    expect(tip.parentElement?.className).toBe("tk-v1-label-info-row");
  });

  it("hides a choice-select label while keeping it as the trigger's accessible name", () => {
    render(
      <TkChoiceSelect
        label="Rating"
        hideLabel
        value=""
        onChange={() => {}}
        options={[{ value: "", label: "Any rating" }]}
      />,
    );
    expect(screen.getByRole("button", { name: "Rating" })).toBeTruthy();
    expect(screen.getByText("Rating").className).toContain("tk-v1-label-hidden");
  });

  it("puts a field's suffix inside the control, after the input", () => {
    render(<TkField label="Expires after" suffix="days" width="xs" />);
    const input = screen.getByLabelText("Expires after");
    const suffix = screen.getByText("days");
    expect(suffix.className).toBe("tk-v1-input-suffix");
    expect(suffix.parentElement).toBe(input.parentElement);
    expect(input.nextElementSibling).toBe(suffix);
  });

  it("forwards searchable choice-select behavior", () => {
    render(
      <TkChoiceSelect
        label="Business developer"
        value=""
        onChange={() => {}}
        options={[{ value: "alex", label: "Alex Morgan" }]}
        searchable
        searchPlaceholder="Find a business developer"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Business developer" }));
    expect(screen.getByRole("textbox", { name: "Find a business developer" })).toBeTruthy();
  });

  it("allows pages to preserve heading hierarchy and tutorial hooks", () => {
    render(
      <TkSection title="Chat settings" headingLevel={2} data-tutorial-id="settings-chat">
        Content
      </TkSection>,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Chat settings" })).toBeTruthy();
    expect(document.querySelector("[data-tutorial-id='settings-chat']")).toBeTruthy();
  });

  it("provides consistent empty and loading states", () => {
    render(
      <>
        <TkEmptyState title="Nothing here yet" />
        <TkLoadingState label="Loading records" size="inline" />
      </>,
    );

    expect(screen.getByRole("heading", { name: "Nothing here yet" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("Loading records");
    expect(screen.getByRole("status").className).toContain("tk-v1-loading-state-inline");
  });

  it("renders a badge as a plain span unless it is given a click handler", () => {
    render(<TkBadge tone="success">Following</TkBadge>);
    const badge = screen.getByText("Following");
    expect(badge.tagName).toBe("SPAN");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders an interactive badge as one button that carries its expanded state", () => {
    const onClick = vi.fn();
    render(
      <TkBadge tone="warning" aria-expanded={false} onClick={onClick}>
        2 failed
      </TkBadge>,
    );
    const badge = screen.getByRole("button", { name: "2 failed" });
    expect(badge.className).toContain("tk-v1-badge-warning");
    expect(badge.className).toContain("tk-v1-badge-action");
    expect(badge.getAttribute("aria-expanded")).toBe("false");
    expect(badge.getAttribute("type")).toBe("button");
    fireEvent.click(badge);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("puts a title on the plain badge's span", () => {
    render(<TkBadge title="Last synced 2 minutes ago">Synced</TkBadge>);
    const badge = screen.getByText("Synced");
    expect(badge.tagName).toBe("SPAN");
    expect(badge.getAttribute("title")).toBe("Last synced 2 minutes ago");
  });

  it("shows an error first and the hint under it, and describes the control by both", () => {
    render(<TkField label="Daily quota" error="Quota is too high." hint="Whole numbers, 1 to 500." />);
    const input = screen.getByRole("textbox", { name: "Daily quota" });
    const [error, hint] = (input.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id));
    expect(error?.textContent).toBe("Quota is too high.");
    expect(error?.className).toContain("tk-v1-field-support-error");
    expect(hint?.textContent).toBe("Whole numbers, 1 to 500.");
    expect(hint?.className).not.toContain("tk-v1-field-support-error");
    expect(error?.nextElementSibling).toBe(hint);
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });

  it("keeps the hint alone as before when there is no error", () => {
    render(<TkField label="Daily quota" hint="Whole numbers." />);
    const input = screen.getByRole("textbox", { name: "Daily quota" });
    expect(document.getElementById(input.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
      "Whole numbers.",
    );
    expect(input.getAttribute("aria-invalid")).toBeNull();
  });

  it("gives TkSelect an error that shows with its hint", () => {
    render(
      <TkSelect label="Region" error="Pick a region." hint="Where orders ship from.">
        <option value="">-</option>
      </TkSelect>,
    );
    const select = screen.getByRole("combobox", { name: "Region" });
    expect(select.getAttribute("aria-invalid")).toBe("true");
    const described = (select.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual(["Pick a region.", "Where orders ship from."]);
  });

  it("gives TkChoiceSelect an error that shows with its hint", () => {
    render(
      <TkChoiceSelect
        label="Shop"
        value=""
        onChange={() => {}}
        options={[{ value: "a", label: "Lumen" }]}
        error="Pick a shop."
        hint="Shops you manage."
      />,
    );
    const trigger = screen.getByRole("button", { name: "Shop" });
    const described = (trigger.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual(["Pick a shop.", "Shops you manage."]);
  });

  it("lays fields on one line in equal columns, two by default", () => {
    const { container } = render(
      <>
        <TkFormRow data-testid="pair">
          <TkField label="Minimum" />
          <TkField label="Maximum" hint="Up to 500." />
        </TkFormRow>
        <TkFormRow columns={3} data-testid="triple">
          <TkField label="A" />
          <TkField label="B" />
          <TkField label="C" />
        </TkFormRow>
      </>,
    );
    expect(screen.getByTestId("pair").className).toContain("tk-v1-form-row-2");
    expect(screen.getByTestId("triple").className).toContain("tk-v1-form-row-3");
    expect(container.querySelectorAll("[data-testid='pair'] > .tk-v1-field")).toHaveLength(2);
  });

  it("tones a metric's change and draws its progress bar", () => {
    const { container } = render(
      <>
        <TkMetric label="Orders" value="912" delta="+3%" />
        <TkMetric label="Refunds" value="40" delta="+9%" deltaTone="danger" />
        <TkMetric
          label="Quota used"
          value="64%"
          progress={{ value: 64, max: 100, tone: "warning", label: "Quota used" }}
        />
      </>,
    );
    const deltas = Array.from(container.querySelectorAll(".tk-v1-metric > small"));
    expect(deltas[0]?.className).toBe("tk-v1-metric-delta-success");
    expect(deltas[1]?.className).toBe("tk-v1-metric-delta-danger");
    const bar = screen.getByRole("progressbar", { name: "Quota used" }) as HTMLProgressElement;
    expect(bar.value).toBe(64);
    expect(bar.closest(".tk-v1-metric-progress")).not.toBeNull();
    expect(bar.closest(".tk-v1-progress")?.className).toContain("tk-v1-progress-sm");
    expect(container.querySelectorAll(".tk-v1-metric-progress")).toHaveLength(1);
  });

  it("marks a refreshing table busy without blocking its rows", () => {
    const onActivate = vi.fn();
    const { container } = render(
      <TkTableFrame busy>
        <table>
          <thead>
            <tr>
              <th>Name</th>
            </tr>
          </thead>
          <tbody>
            <TkInteractiveTableRow aria-label="Open Row" onActivate={onActivate}>
              <td>Row</td>
            </TkInteractiveTableRow>
          </tbody>
        </table>
      </TkTableFrame>,
    );
    const frame = container.firstElementChild as HTMLElement;
    expect(frame.getAttribute("aria-busy")).toBe("true");
    expect(frame.className).toContain("tk-v1-table-frame-busy");
    fireEvent.click(screen.getByText("Row"));
    expect(onActivate).toHaveBeenCalled();
  });

  it("is not busy unless asked", () => {
    const { container } = render(
      <TkTableFrame>
        <table>
          <tbody>
            <tr>
              <td>Row</td>
            </tr>
          </tbody>
        </table>
      </TkTableFrame>,
    );
    expect(container.firstElementChild?.getAttribute("aria-busy")).toBeNull();
    expect(container.firstElementChild?.className).not.toContain("tk-v1-table-frame-busy");
  });

  it("moves the single shared indicator across TkTabs (line and rail) and TkSegmented", () => {
    function Switcher() {
      const [line, setLine] = useState("a");
      const [rail, setRail] = useState("r1");
      const [seg, setSeg] = useState("s1");
      return (
        <>
          <TkTabs
            label="Line tabs"
            value={line}
            onChange={setLine}
            items={[
              { id: "a", label: "Alpha" },
              { id: "b", label: "Beta" },
            ]}
          />
          <TkTabs
            label="Rail tabs"
            variant="rail"
            value={rail}
            onChange={setRail}
            items={[
              { id: "r1", label: "One", description: "First" },
              { id: "r2", label: "Two", description: "Second" },
            ]}
          />
          <TkSegmented
            label="Mode"
            value={seg}
            onChange={setSeg}
            items={[
              { id: "s1", label: "Day" },
              { id: "s2", label: "Week" },
            ]}
          />
        </>
      );
    }

    const { container } = render(<Switcher />);
    expect(container.querySelectorAll(".tk-v1-tab-indicator")).toHaveLength(1);
    expect(container.querySelectorAll(".tk-v1-tab-rail-indicator")).toHaveLength(1);
    expect(container.querySelectorAll(".tk-v1-segmented-indicator")).toHaveLength(1);

    fireEvent.click(screen.getByRole("tab", { name: "Beta" }));
    expect(screen.getByRole("tab", { name: "Beta" }).querySelector(".tk-v1-tab-indicator")).not.toBeNull();
    expect(screen.getByRole("tab", { name: "Alpha" }).querySelector(".tk-v1-tab-indicator")).toBeNull();

    fireEvent.click(screen.getByRole("tab", { name: /Two/ }));
    expect(screen.getByRole("tab", { name: /Two/ }).querySelector(".tk-v1-tab-rail-indicator")).not.toBeNull();

    fireEvent.click(screen.getByRole("radio", { name: "Week" }));
    expect(screen.getByRole("radio", { name: "Week" }).querySelector(".tk-v1-segmented-indicator")).not.toBeNull();
    expect(screen.getByRole("radio", { name: "Day" }).querySelector(".tk-v1-segmented-indicator")).toBeNull();
  });
});
