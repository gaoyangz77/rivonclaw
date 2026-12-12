// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import {
  TkDecisionBundle,
  TkDecisionCell,
  TkDecisionFacts,
  TkDecisionLead,
  TkDecisionReason,
  TkDecisionRow,
} from "./DecisionBundle.js";

afterEach(cleanup);

describe("TkDecisionBundle", () => {
  it("renders the head, the lead, and one row per item with its index", () => {
    render(
      <TkDecisionBundle
        aria-label="Sample decisions"
        eyebrow="Samples"
        summary="2 samples: 1 approve, 1 reject"
        note="Approving applies to all"
        lead={<p>Creator facts</p>}
      >
        <TkDecisionRow
          index={1}
          identity={<TkDecisionFacts>Shop A</TkDecisionFacts>}
          reason={<TkDecisionReason title="Low sales">Below the bar</TkDecisionReason>}
        >
          <TkDecisionCell tone="signal" label="Expected sales" value="12" />
          <TkDecisionCell label="Decision" detail="Platform executes">
            <span>Reject</span>
          </TkDecisionCell>
        </TkDecisionRow>
        <TkDecisionRow index={2} identity="Product B">
          <TkDecisionCell tone="history" label="Staff" value="Approve" />
        </TkDecisionRow>
      </TkDecisionBundle>,
    );
    const bundle = screen.getByLabelText("Sample decisions");
    expect(within(bundle).getByText("2 samples: 1 approve, 1 reject").tagName).toBe("STRONG");
    expect(within(bundle).getByText("Approving applies to all")).toBeTruthy();
    expect(within(bundle).getByText("Creator facts")).toBeTruthy();
    expect(within(bundle).getAllByRole("article")).toHaveLength(2);
    expect(within(bundle).getByText("Low sales")).toBeTruthy();
    expect(within(bundle).getByText("Below the bar").tagName).toBe("P");
    expect(within(bundle).getByText("Platform executes").tagName).toBe("SMALL");
    expect(bundle.querySelector(".tk-v1-decision-cell-signal")).not.toBeNull();
    expect(bundle.querySelector(".tk-v1-decision-cell-history")).not.toBeNull();
  });

  it("omits the reason block when there is no reason", () => {
    const { container } = render(
      <TkDecisionBundle eyebrow="Samples" summary="1 sample">
        <TkDecisionRow index={1} identity="Product">
          <TkDecisionCell label="Decision" value="Approve" />
        </TkDecisionRow>
      </TkDecisionBundle>,
    );
    expect(container.querySelector(".tk-v1-decision-reason")).toBeNull();
    expect(container.querySelector(".tk-v1-decision-bundle-note")).toBeNull();
  });
});

describe("TkDecisionLead", () => {
  it("lists each label beside its figure under a title", () => {
    render(
      <TkDecisionLead
        aria-label="Creator figures"
        title="Creator performance"
        items={[
          { id: "followers", label: "Followers", value: "8.4k" },
          { id: "views", label: "Average views", value: "3.1k" },
        ]}
      />,
    );
    const lead = screen.getByLabelText("Creator figures");
    expect(within(lead).getByText("Creator performance")).toBeTruthy();
    expect(within(lead).getByText("Followers").tagName).toBe("DT");
    expect(within(lead).getByText("3.1k").tagName).toBe("DD");
  });
});
