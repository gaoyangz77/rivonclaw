// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { LazyMotion, domMax } from "motion/react";
import { TkAnimatedQueue, TkAnimatedQueueItem, TkStepTransition } from "./MotionPrimitives.js";

afterEach(cleanup);

describe("MotionPrimitives", () => {
  it("switches steps cleanly through TkStepTransition inside strict LazyMotion", () => {
    const { rerender } = render(
      <LazyMotion features={domMax} strict>
        <TkStepTransition stepKey="step-1" direction={1}>
          <div>First step content</div>
        </TkStepTransition>
      </LazyMotion>,
    );
    expect(screen.getByText("First step content")).toBeTruthy();

    rerender(
      <LazyMotion features={domMax} strict>
        <TkStepTransition stepKey="step-2" direction={1}>
          <div>Second step content</div>
        </TkStepTransition>
      </LazyMotion>,
    );
    expect(screen.getByText("Second step content")).toBeTruthy();
  });

  it("renders, updates and removes items inside TkAnimatedQueue", () => {
    const { rerender } = render(
      <LazyMotion features={domMax} strict>
        <TkAnimatedQueue as="ul" aria-label="Checks">
          <TkAnimatedQueueItem key="a" as="li" index={0}>
            Products synced
          </TkAnimatedQueueItem>
          <TkAnimatedQueueItem key="b" as="li" index={1}>
            Inquiries checked
          </TkAnimatedQueueItem>
        </TkAnimatedQueue>
      </LazyMotion>,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);

    rerender(
      <LazyMotion features={domMax} strict>
        <TkAnimatedQueue as="ul" aria-label="Checks">
          <TkAnimatedQueueItem key="b" as="li" index={0}>
            Inquiries checked
          </TkAnimatedQueueItem>
        </TkAnimatedQueue>
      </LazyMotion>,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Inquiries checked")).toBeTruthy();
  });
});
