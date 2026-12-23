import { describe, expect, it } from "vitest";
import { CLOSE_UP_ZOOM, zoomInIfFarOut, zoomToSplitCluster } from "./mapZoom";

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

describe("zoomToSplitCluster", () => {
  it("zooms in to where the cluster splits", () => {
    expect(zoomToSplitCluster(10.5, 13)).toBe(13);
  });

  it("never zooms out", () => {
    expect(zoomToSplitCluster(13.4, 12)).toBe(13.4);
    expect(zoomToSplitCluster(16, 12)).toBe(16);
  });

  it("never zooms in past the close-up zoom, where every cluster has split", () => {
    expect(zoomToSplitCluster(12, 27)).toBe(CLOSE_UP_ZOOM);
  });
});
