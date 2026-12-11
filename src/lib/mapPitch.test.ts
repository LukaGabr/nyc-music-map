import { describe, expect, it } from "vitest";
import { isPitch3D, PITCH_3D_THRESHOLD_DEGREES } from "./mapPitch";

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
