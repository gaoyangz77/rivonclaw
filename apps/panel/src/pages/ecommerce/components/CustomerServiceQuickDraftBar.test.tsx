// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import i18n from "../../../i18n/index.js";
import { ToastProvider } from "../../../components/Toast.js";
import {
  CustomerServiceQuickDraftBar,
  buildCustomerServiceQuickDraft,
} from "./CustomerServiceQuickDraftBar.js";

beforeEach(async () => {
  await i18n.changeLanguage("zh");
});

afterEach(cleanup);

describe("CustomerServiceQuickDraftBar", () => {
  it("builds grounded English and Chinese drafts per buyer intent and tone", () => {
    const shipping = buildCustomerServiceQuickDraft({
      buyerName: "Sarah Johnson",
      latestBuyerMessage: "Hi, where is my package? Tracking hasn't updated for 3 days.",
      orderId: "576833748427839658",
      tone: "friendly",
    });
    expect(shipping.intent).toBe("shipping");
    expect(shipping.english).toContain("Hi Sarah");
    expect(shipping.english).toContain("#27839658");
    expect(shipping.chinese).toContain("Sarah");

    const damage = buildCustomerServiceQuickDraft({
      buyerName: "7482910482910",
      latestBuyerMessage: "The bottle arrived broken and leaking!",
      orderId: null,
      tone: "empathy",
    });
    expect(damage.intent).toBe("damage");
    expect(damage.english).toContain("Hi there");
    expect(damage.english).toContain("photo");
  });

  it("switches tones, copies English draft on Tab, and ignores Tab inside text inputs", async () => {
    const onCopyDraft = vi.fn().mockResolvedValue(undefined);
    render(
      <ToastProvider>
        <div>
          <input aria-label="other-input" />
          <CustomerServiceQuickDraftBar
            conversationKey="shop-1:conv-1"
            buyerName="Emma"
            latestBuyerMessage="Can I get a refund for this order?"
            orderId="9988776655"
            onCopyDraft={onCopyDraft}
          />
        </div>
      </ToastProvider>,
    );

    expect(screen.getByTestId("cs-quick-draft-bar")).toBeTruthy();

    // Switch to concise tone
    fireEvent.click(screen.getByRole("radio", { name: i18n.t("uxWorkspace.csDraftToneConcise") }));
    const conciseDraft = buildCustomerServiceQuickDraft({
      buyerName: "Emma",
      latestBuyerMessage: "Can I get a refund for this order?",
      orderId: "9988776655",
      tone: "concise",
    });
    expect(screen.getByText(conciseDraft.english)).toBeTruthy();

    // Tab inside an input must NOT trigger draft copy
    fireEvent.keyDown(screen.getByLabelText("other-input"), { key: "Tab" });
    expect(onCopyDraft).not.toHaveBeenCalled();

    // Tab outside editable inputs copies English draft and shows toast
    fireEvent.keyDown(document.body, { key: "Tab" });
    await waitFor(() => expect(onCopyDraft).toHaveBeenCalledWith(conciseDraft.english));
    expect(await screen.findByText(i18n.t("uxWorkspace.csDraftCopiedToast"))).toBeTruthy();
  });

  it("fills escalation guidance and copies draft when an escalation is open", async () => {
    const onCopyDraft = vi.fn().mockResolvedValue(undefined);
    const onApplyToEscalation = vi.fn();
    render(
      <ToastProvider>
        <CustomerServiceQuickDraftBar
          conversationKey="shop-1:conv-2"
          buyerName="Liam"
          latestBuyerMessage="The serum bottle cracked during delivery."
          orderId="1122334455"
          hasOpenEscalation
          onApplyToEscalation={onApplyToEscalation}
          onCopyDraft={onCopyDraft}
        />
      </ToastProvider>,
    );

    const expected = buildCustomerServiceQuickDraft({
      buyerName: "Liam",
      latestBuyerMessage: "The serum bottle cracked during delivery.",
      orderId: "1122334455",
      tone: "friendly",
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(i18n.t("uxWorkspace.csDraftFillEscalationAction")),
      }),
    );

    await waitFor(() => expect(onCopyDraft).toHaveBeenCalledWith(expected.english));
    expect(onApplyToEscalation).toHaveBeenCalledWith(expected.english);
    expect(
      await screen.findByText(i18n.t("uxWorkspace.csDraftFilledEscalationToast")),
    ).toBeTruthy();
  });
});
