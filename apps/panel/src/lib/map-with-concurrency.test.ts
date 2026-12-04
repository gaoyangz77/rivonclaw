import { describe, expect, it } from "vitest";
import { mapWithConcurrency } from "./map-with-concurrency.js";

describe("mapWithConcurrency", () => {
  it("never runs more than the limit at once and visits every item", async () => {
    let running = 0;
    let peak = 0;
    const seen: number[] = [];
    await mapWithConcurrency([1, 2, 3, 4, 5, 6, 7, 8, 9], 4, async (item) => {
      running += 1;
      peak = Math.max(peak, running);
      await new Promise((resolve) => setTimeout(resolve, 2));
      seen.push(item);
      running -= 1;
    });
    expect(peak).toBe(4);
    expect(seen.sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("finishes the rest after a failure and then throws the first one", async () => {
    const seen: number[] = [];
    await expect(
      mapWithConcurrency([1, 2, 3], 1, async (item) => {
        seen.push(item);
        if (item === 1) throw new Error("first");
      }),
    ).rejects.toThrow("first");
    expect(seen).toEqual([1, 2, 3]);
  });

  it("does nothing for no items", async () => {
    await mapWithConcurrency([], 4, async () => {
      throw new Error("never");
    });
  });
});
