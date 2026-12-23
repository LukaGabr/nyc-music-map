import { describe, expect, it } from "vitest";
import { findNearestPin, type PinOnScreen } from "./nearestPin";

const leftPin: PinOnScreen = { placeId: "left", screenPosition: { x: 100, y: 100 } };
const rightPin: PinOnScreen = { placeId: "right", screenPosition: { x: 134, y: 100 } };

describe("findNearestPin", () => {
  it("returns the pin closest to the click, whatever the list order", () => {
    const clickNearLeftPin = { x: 115, y: 100 };
    expect(findNearestPin(clickNearLeftPin, [leftPin, rightPin])).toBe(leftPin);
    expect(findNearestPin(clickNearLeftPin, [rightPin, leftPin])).toBe(leftPin);
  });

  it("measures distance both across and down", () => {
    const pinBelow: PinOnScreen = { placeId: "below", screenPosition: { x: 100, y: 110 } };
    expect(findNearestPin({ x: 100, y: 120 }, [leftPin, pinBelow])).toBe(pinBelow);
  });

  it("returns the first pin when two are equally close", () => {
    expect(findNearestPin({ x: 117, y: 100 }, [leftPin, rightPin])).toBe(leftPin);
  });

  it("returns undefined when there are no pins", () => {
    expect(findNearestPin({ x: 0, y: 0 }, [])).toBeUndefined();
  });
});
