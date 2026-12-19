// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkSandboxStage, TkSandboxStep } from "./Sandbox.js";

afterEach(cleanup);

describe("TkSandboxStage", () => {
  it("lays the steps beside an aside when one is given", () => {
    const { container } = render(
      <TkSandboxStage header={<span>Lin</span>} aside={<span>picture</span>}>
        <TkSandboxStep agency="input" label="Buyer asks">
          Refund $58
        </TkSandboxStep>
      </TkSandboxStage>,
    );
    expect(container.querySelector(".tk-v1-sandbox-body-aside")).not.toBeNull();
    expect(screen.getByText("picture")).toBeTruthy();
  });

  it("has no aside column without an aside", () => {
    const { container } = render(
      <TkSandboxStage header={<span>Lin</span>}>
        <TkSandboxStep agency="ai" label="AI found">
          Over the limit
        </TkSandboxStep>
      </TkSandboxStage>,
    );
    expect(container.querySelector(".tk-v1-sandbox-body-aside")).toBeNull();
    expect(container.querySelector(".tk-v1-sandbox-aside")).toBeNull();
  });
});

describe("TkSandboxStep", () => {
  it("marks who acts with its agency rail and shows its status", () => {
    const { container } = render(
      <TkSandboxStep agency="seller" label="Your call" status={<span>Pending</span>}>
        Approve $15
      </TkSandboxStep>,
    );
    expect(container.querySelector(".tk-v1-sandbox-step-seller")).not.toBeNull();
    expect(screen.getByText("Your call")).toBeTruthy();
    expect(screen.getByText("Pending")).toBeTruthy();
  });
});
