// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { LazyMotion, MotionGlobalConfig, domMax } from "motion/react";
import { TkKbd } from "./Primitives.js";
import {
  TkAnimatedQueue,
  TkAnimatedQueueItem,
  TkNumberTicker,
  TkStaggerGroup,
  TkStaggerItem,
  TkStepTransition,
  TkStreamingText,
  TkTriageStack,
} from "./MotionPrimitives.js";

afterEach(() => {
  MotionGlobalConfig.skipAnimations = true;
  vi.useRealTimers();
  vi.restoreAllMocks();
  cleanup();
});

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

  it("renders TkKbd in default and subtle modes", () => {
    const { container } = render(
      <div>
        <TkKbd>⌘K</TkKbd>
        <TkKbd subtle>Esc</TkKbd>
      </div>,
    );
    const kbds = container.querySelectorAll("kbd");
    expect(kbds).toHaveLength(2);
    expect(kbds[0].className).toContain("tk-v1-kbd");
    expect(kbds[0].className).not.toContain("tk-v1-kbd-subtle");
    expect(kbds[1].className).toContain("tk-v1-kbd-subtle");
  });

  it("renders TkNumberTicker synchronously when skipAnimations is enabled and updates with formatter", () => {
    const { rerender, container } = render(
      <TkNumberTicker value={38} format={(v) => `$${Math.round(v).toLocaleString()}`} />,
    );
    expect(screen.getByText("$38")).toBeTruthy();
    expect(container.querySelector(".tk-v1-number-ticker")).not.toBeNull();

    rerender(
      <TkNumberTicker value={1250} format={(v) => `$${Math.round(v).toLocaleString()}`} />,
    );
    expect(screen.getByText("$1,250")).toBeTruthy();
  });

  it("eases TkNumberTicker smoothly via requestAnimationFrame when animations are active", () => {
    MotionGlobalConfig.skipAnimations = false;
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      frames.push(cb);
      return frames.length;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    render(<TkNumberTicker value={100} durationMs={400} />);
    expect(screen.getByText("0")).toBeTruthy();

    act(() => {
      frames[0]?.(0);
    });
    act(() => {
      frames[1]?.(200);
    });
    expect(screen.getByText("88")).toBeTruthy();

    act(() => {
      frames[2]?.(400);
    });
    expect(screen.getByText("100")).toBeTruthy();
  });

  it("renders TkStaggerGroup and TkStaggerItem synchronously and under strict LazyMotion", () => {
    const { container } = render(
      <TkStaggerGroup data-testid="stagger-group">
        <TkStaggerItem index={0}>First card</TkStaggerItem>
        <TkStaggerItem index={4}>Second card</TkStaggerItem>
      </TkStaggerGroup>,
    );
    expect(container.querySelector(".tk-v1-stagger-group")).not.toBeNull();
    expect(screen.getByText("First card")).toBeTruthy();
    expect(screen.getByText("Second card")).toBeTruthy();

    MotionGlobalConfig.skipAnimations = false;
    render(
      <LazyMotion features={domMax} strict>
        <TkStaggerGroup>
          <TkStaggerItem index={2}>Animated card</TkStaggerItem>
        </TkStaggerGroup>
      </LazyMotion>,
    );
    expect(screen.getByText("Animated card")).toBeTruthy();
  });

  it("renders TkStreamingText immediately under skipAnimations and calls onComplete", () => {
    const onComplete = vi.fn();
    const { container } = render(
      <TkStreamingText text="Ready to ship within 24 hours." onComplete={onComplete} />,
    );
    expect(screen.getByText("Ready to ship within 24 hours.")).toBeTruthy();
    expect(container.querySelector(".tk-v1-stream-caret")).toBeNull();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("streams TkStreamingText progressively with caret when animations are enabled", () => {
    MotionGlobalConfig.skipAnimations = false;
    vi.useFakeTimers();
    const onComplete = vi.fn();

    const { container } = render(
      <TkStreamingText
        text="Hello shop"
        chunkSize={4}
        intervalMs={20}
        onComplete={onComplete}
      />,
    );

    expect(container.querySelector(".tk-v1-stream-caret")).not.toBeNull();
    expect(onComplete).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(container.textContent).toBe("Hell");
    expect(container.querySelector(".tk-v1-stream-caret")).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(60);
    });
    expect(container.textContent).toBe("Hello shop");
    expect(container.querySelector(".tk-v1-stream-caret")).toBeNull();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("transitions cards through TkTriageStack across approve, reject and skip directions", () => {
    const { rerender, container } = render(
      <LazyMotion features={domMax} strict>
        <TkTriageStack itemKey="creator-1" exitDirection="approve">
          <div>Maya Lin</div>
        </TkTriageStack>
      </LazyMotion>,
    );
    expect(container.querySelector(".tk-v1-triage-deck")).not.toBeNull();
    expect(screen.getByText("Maya Lin")).toBeTruthy();

    rerender(
      <LazyMotion features={domMax} strict>
        <TkTriageStack itemKey="creator-2" exitDirection="reject">
          <div>Chloe Park</div>
        </TkTriageStack>
      </LazyMotion>,
    );
    expect(screen.getByText("Chloe Park")).toBeTruthy();

    MotionGlobalConfig.skipAnimations = false;
    rerender(
      <LazyMotion features={domMax} strict>
        <TkTriageStack itemKey="creator-3" exitDirection="skip">
          <div>Jake Rivera</div>
        </TkTriageStack>
      </LazyMotion>,
    );
    expect(screen.getByText("Jake Rivera")).toBeTruthy();
  });
});
