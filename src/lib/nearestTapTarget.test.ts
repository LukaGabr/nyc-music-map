import { describe, expect, it } from "vitest";
import { findNearestTapTarget, type TapTarget } from "./nearestTapTarget";

const leftPin: TapTarget = {
  kind: "place",
  placeId: "left",
  screenPosition: { x: 100, y: 100 },
};
const rightPin: TapTarget = {
  kind: "place",
  placeId: "right",
  screenPosition: { x: 134, y: 100 },
};
const clusterBelowLeftPin: TapTarget = {
  kind: "cluster",
  clusterId: 1,
  clusterCenter: [-73.99, 40.73],
  screenPosition: { x: 100, y: 130 },
};

describe("findNearestTapTarget", () => {
  it("returns the pin closest to the click, whatever the list order", () => {
    const clickNearLeftPin = { x: 115, y: 100 };
    expect(findNearestTapTarget(clickNearLeftPin, [leftPin, rightPin])).toBe(leftPin);
    expect(findNearestTapTarget(clickNearLeftPin, [rightPin, leftPin])).toBe(leftPin);
  });

  it("lets the nearest one win between a pin and a cluster", () => {
    const tapTargets = [leftPin, clusterBelowLeftPin];
    expect(findNearestTapTarget({ x: 100, y: 112 }, tapTargets)).toBe(leftPin);
    expect(findNearestTapTarget({ x: 100, y: 118 }, tapTargets)).toBe(clusterBelowLeftPin);
  });

  it("returns the first one when two are equally close", () => {
    expect(findNearestTapTarget({ x: 117, y: 100 }, [leftPin, rightPin])).toBe(leftPin);
  });

  it("returns undefined when there is nothing to tap", () => {
    expect(findNearestTapTarget({ x: 0, y: 0 }, [])).toBeUndefined();
  });
});
