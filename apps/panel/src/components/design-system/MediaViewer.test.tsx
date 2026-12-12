import { describe, expect, it } from "vitest";
import { tkMediaFitClass } from "./MediaViewer.js";

describe("tkMediaFitClass", () => {
  it("is the class that fits a picture or video inside its box without cropping", () => {
    expect(tkMediaFitClass).toBe("tk-v1-media-fit");
  });
});
