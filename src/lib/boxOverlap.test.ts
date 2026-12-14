import { describe, expect, it } from "vitest";
import { doBoxesOverlap, type Box } from "./boxOverlap";

// A 100×50 box with its top-left corner at (left, top).
function boxAt(left: number, top: number): Box {
  return { left, top, right: left + 100, bottom: top + 50 };
}

describe("doBoxesOverlap", () => {
  it("counts boxes that overlap", () => {
    expect(doBoxesOverlap(boxAt(0, 0), boxAt(50, 25))).toBe(true);
  });

  it("doesn't count touching edges with no gap, but does with a 4px gap", () => {
    expect(doBoxesOverlap(boxAt(0, 0), boxAt(100, 0))).toBe(false);
    expect(doBoxesOverlap(boxAt(0, 0), boxAt(100, 0), 4)).toBe(true);
  });

  it("doesn't count boxes side by side 10px apart with a 4px gap", () => {
    expect(doBoxesOverlap(boxAt(0, 0), boxAt(110, 0), 4)).toBe(false);
  });

  it("counts boxes side by side 3px apart with a 4px gap", () => {
    expect(doBoxesOverlap(boxAt(0, 0), boxAt(103, 0), 4)).toBe(true);
  });

  it("counts a box inside another", () => {
    const outerBox: Box = { left: 0, top: 0, right: 300, bottom: 300 };
    expect(doBoxesOverlap(outerBox, boxAt(100, 100))).toBe(true);
  });

  it("doesn't count boxes far apart", () => {
    expect(doBoxesOverlap(boxAt(0, 0), boxAt(500, 400), 4)).toBe(false);
  });

  it("gives the same answer in either order", () => {
    const pairs: [Box, Box][] = [
      [boxAt(0, 0), boxAt(50, 25)],
      [boxAt(0, 0), boxAt(103, 0)],
      [boxAt(0, 0), boxAt(110, 0)],
    ];
    for (const [boxA, boxB] of pairs) {
      expect(doBoxesOverlap(boxA, boxB, 4)).toBe(doBoxesOverlap(boxB, boxA, 4));
    }
  });
});
