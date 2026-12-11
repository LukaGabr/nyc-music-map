import { describe, expect, it } from "vitest";
import { CLOSE_UP_ZOOM, zoomInIfFarOut } from "./mapZoom";

describe("zoomInIfFarOut", () => {
  it("zooms in to the close-up zoom when below the threshold", () => {
    expect(zoomInIfFarOut(11)).toBe(CLOSE_UP_ZOOM);
    expect(zoomInIfFarOut(13.9)).toBe(CLOSE_UP_ZOOM);
  });

  it("keeps the current zoom at exactly the threshold", () => {
    expect(zoomInIfFarOut(14)).toBe(14);
  });

  it("keeps the current zoom above the threshold, even past the close-up zoom", () => {
    expect(zoomInIfFarOut(14.5)).toBe(14.5);
    expect(zoomInIfFarOut(18)).toBe(18);
  });
});
