// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import i18n from "../../i18n/index.js";
import { BulkShopDialog } from "./BulkShopDialog.js";
import { AddExceptionDialog } from "./AddExceptionDialog.js";
import type { SettingGroupDescriptor, SettingValidationSource, ShopSettingRow } from "./rules-types.js";
import type { BulkShopOwnState } from "./useBulkShopOwn.js";

const { Own, Inherit, Append } = GQL.ShopSettingSourceMode;

const descriptor = {
  group: "CS_BUSINESS_PROMPT",
  id: "csBusinessPrompt",
  modes: [Inherit, Own],
  emptyValue: "",
  Editor: ({ value, onChange, disabled, scope }: any) => (
    <textarea aria-label={`editor-${scope}`} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
  ),
  isEmptyValue: (value: string) => value.trim() === "",
  validate: (value: string) => (value.includes("!") ? "No exclamation marks" : null),
  describeValue: (value: string) => value,
  toShopServicesInput: () => ({}),
} as unknown as SettingGroupDescriptor<string>;

/** A validation source for groups that do not ask about other groups. */
const NO_VALIDATION: SettingValidationSource = {
  forAccount: () => ({ isAnyBlank: () => false }),
  forShops: () => ({ isAnyBlank: () => false }),
};

const row = (id: string, extra: Partial<ShopSettingRow<string>> = {}): ShopSettingRow<string> => ({
  id,
  label: `Shop ${id}`,
  labelSensitive: false,
  market: "US",
  searchText: `shop ${id}`,
  mode: Own,
  addition: "",
  appliedRevision: 1,
  failedAt: null,
  failureCode: null,
  value: "mine",
  platformText: "",
  ...extra,
});

function bulkState(overrides: Partial<BulkShopOwnState<string>> = {}): BulkShopOwnState<string> {
  return {
    running: false,
    progress: null,
    result: null,
    errorKey: null,
    save: vi.fn().mockResolvedValue(true),
    retryFailed: vi.fn().mockResolvedValue(true),
    reset: vi.fn(),
    ...overrides,
  };
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

function open(rows: ShopSettingRow<string>[], bulk = bulkState(), extra: Partial<Parameters<typeof BulkShopDialog<string>>[0]> = {}) {
  const onSaved = vi.fn();
  const onClose = vi.fn();
  render(
    <BulkShopDialog
      descriptor={descriptor}
      rows={rows}
      accountValue="account"
      bulk={bulk}
      validation={NO_VALIDATION}
      busy={false}
      onSaved={onSaved}
      onClose={onClose}
      {...extra}
    />,
  );
  return { bulk, onSaved, onClose, dialog: screen.getByRole("dialog") };
}

describe("BulkShopDialog", () => {
  it("names the shops, warns in plain words and states the count on the button", () => {
    const { dialog } = open([row("a"), row("b"), row("c")]);
    expect(within(dialog).getByText("Bulk edit 3 stores · Business prompt")).toBeTruthy();
    expect(within(dialog).getByText("Shop a")).toBeTruthy();
    expect(within(dialog).getByText("Shop c")).toBeTruthy();
    expect(
      within(dialog).getByText(
        "After you save, these 3 stores will all use this setting and stop following the account setting. Their current settings will be replaced.",
      ),
    ).toBeTruthy();
    expect(within(dialog).getByRole("button", { name: "Save to 3 stores" })).toBeTruthy();
  });

  it("starts from the shops' shared value, and from the account value when they differ", () => {
    open([row("a", { value: "same" }), row("b", { value: "same" })]);
    expect((screen.getByLabelText("editor-shops") as HTMLTextAreaElement).value).toBe("same");
    cleanup();
    open([row("a", { value: "one" }), row("b", { value: "two" })]);
    expect((screen.getByLabelText("editor-shops") as HTMLTextAreaElement).value).toBe("account");
  });

  it("cannot save when every shop already holds this value as its own", () => {
    const { dialog } = open([row("a", { value: "same" }), row("b", { value: "same" })]);
    expect((within(dialog).getByRole("button", { name: "Save to 2 stores" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("can save the shared value when a shop only needs to leave the account setting", () => {
    const { dialog } = open([row("a", { value: "same", mode: Inherit }), row("b", { value: "same" })]);
    expect((within(dialog).getByRole("button", { name: "Save to 2 stores" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("explains a draft that is not valid and does not save it", () => {
    const { dialog } = open([row("a"), row("b")]);
    fireEvent.change(within(dialog).getByLabelText("editor-shops"), { target: { value: "wow!" } });
    expect(within(dialog).getByText("No exclamation marks")).toBeTruthy();
    expect((within(dialog).getByRole("button", { name: "Save to 2 stores" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("saves the edited value for the chosen shops and tells the section when all of them took it", async () => {
    const { dialog, bulk, onSaved } = open([row("a"), row("b")]);
    fireEvent.change(within(dialog).getByLabelText("editor-shops"), { target: { value: "new text" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save to 2 stores" }));
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(bulk.save).toHaveBeenCalledWith(["a", "b"], "new text");
  });

  it("stays open after a partial failure, names the shops that failed and retries only those", async () => {
    const bulk = bulkState({
      result: {
        saved: 1,
        failures: [
          { shopId: "b", label: "Shop b", labelSensitive: false, reasonKey: "shopSettings.errors.generic", planRefusal: null },
        ],
      },
    });
    const { dialog, onSaved } = open([row("a"), row("b")], bulk);
    expect(within(dialog).getByText("Saved: 1 stores · Not saved: 1 stores")).toBeTruthy();
    expect(within(dialog).getByRole("listitem").textContent).toBe("Shop b: Something went wrong. Try again.");
    fireEvent.click(within(dialog).getByRole("button", { name: "Retry failed" }));
    await waitFor(() => expect(bulk.retryFailed).toHaveBeenCalledTimes(1));
    expect(bulk.save).not.toHaveBeenCalled();
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
  });

  it("is disabled while it runs and shows how far it got", () => {
    const { dialog } = open([row("a"), row("b")], bulkState({ running: true, progress: { done: 1, total: 2 } }));
    expect(within(dialog).getByText("Saving: 1 of 2 stores")).toBeTruthy();
    expect((within(dialog).getByRole("button", { name: "Save to 2 stores" }) as HTMLButtonElement).disabled).toBe(true);
    expect((within(dialog).getByLabelText("editor-shops") as HTMLTextAreaElement).disabled).toBe(true);
  });

  it("asks the group's question once, in the plural, before writing, when any shop needs it", async () => {
    const Question = ({ scope, value, onConfirm }: any) => (
      <button onClick={() => onConfirm(`${value}+confirmed`)}>question-{scope}</button>
    );
    const asking = {
      ...descriptor,
      saveConfirmation: { useIsRequired: () => (_: string, saved: string | null) => saved === "mine", Dialog: Question },
    } as SettingGroupDescriptor<string>;
    const bulk = bulkState();
    render(
      <BulkShopDialog descriptor={asking} rows={[row("a"), row("b")]} accountValue="account" bulk={bulk} validation={NO_VALIDATION} busy={false} onSaved={vi.fn()} onClose={vi.fn()} />,
    );
    fireEvent.change(screen.getByLabelText("editor-shops"), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: "Save to 2 stores" }));
    expect(bulk.save).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "question-shops" }));
    await waitFor(() => expect(bulk.save).toHaveBeenCalledWith(["a", "b"], "x+confirmed"));
  });
});

describe("AddExceptionDialog", () => {
  const followers = [row("a", { mode: Inherit }), row("b", { mode: Inherit }), row("c", { mode: Append })];

  it("hands over the ticked shops in list order and stays unavailable until one is ticked", () => {
    const onPick = vi.fn();
    render(<AddExceptionDialog descriptor={descriptor} rows={followers} onPick={onPick} onClose={vi.fn()} />);
    const confirm = screen.getByRole("button", { name: "Set 0 stores separately" }) as HTMLButtonElement;
    expect(confirm.disabled).toBe(true);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Shop c" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Shop a" }));
    expect(screen.getByText("Selected: 2")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Set 2 stores separately" }));
    expect(onPick).toHaveBeenCalledWith(["a", "c"]);
  });

  it("keeps a ticked shop ticked while the search narrows the list", () => {
    const onPick = vi.fn();
    render(<AddExceptionDialog descriptor={descriptor} rows={followers} onPick={onPick} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Shop a" }));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "shop b" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Shop b" }));
    fireEvent.click(screen.getByRole("button", { name: "Set 2 stores separately" }));
    expect(onPick).toHaveBeenCalledWith(["a", "b"]);
  });
});
