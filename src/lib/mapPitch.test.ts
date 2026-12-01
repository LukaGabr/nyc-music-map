import { describe, expect, it } from "vitest";
import { isPitch3D, PITCH_3D_THRESHOLD_DEGREES, zoomForTurning3DOn } from "./mapPitch";

describe("isPitch3D", () => {
  it("treats a flat map as 2D", () => {
    expect(isPitch3D(0)).toBe(false);
  });

  it("treats a tiny tilt up to the threshold as 2D", () => {
    expect(isPitch3D(2)).toBe(false);
    expect(isPitch3D(PITCH_3D_THRESHOLD_DEGREES)).toBe(false);
  });

  it("treats any tilt above the threshold as 3D", () => {
    expect(isPitch3D(PITCH_3D_THRESHOLD_DEGREES + 0.1)).toBe(true);
    expect(isPitch3D(60)).toBe(true);
  });
});

describe("zoomForTurning3DOn", () => {
  const buildingsMinZoom = 14;
  const targetZoomWhenTooFarOut = 15;

  it("zooms in to the target when below the buildings' min zoom", () => {
    expect(zoomForTurning3DOn(11, buildingsMinZoom, targetZoomWhenTooFarOut)).toBe(15);
    expect(zoomForTurning3DOn(13.9, buildingsMinZoom, targetZoomWhenTooFarOut)).toBe(15);
  });

  it("keeps the current zoom at exactly the min zoom", () => {
    expect(zoomForTurning3DOn(14, buildingsMinZoom, targetZoomWhenTooFarOut)).toBe(14);
  });

  it("keeps the current zoom above the min zoom, even past the target", () => {
    expect(zoomForTurning3DOn(14.5, buildingsMinZoom, targetZoomWhenTooFarOut)).toBe(14.5);
    expect(zoomForTurning3DOn(18, buildingsMinZoom, targetZoomWhenTooFarOut)).toBe(18);
  });
});
