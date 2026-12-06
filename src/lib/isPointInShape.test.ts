import type { MultiPolygon, Polygon } from "geojson";
import { describe, expect, it } from "vitest";
import { isPointInShape } from "./isPointInShape";

// A 10 × 10 square with a 2 × 2 hole in the middle (rings closed: first point = last).
const squareWithHole: Polygon = {
  type: "Polygon",
  coordinates: [
    [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
      [0, 0],
    ],
    [
      [4, 4],
      [4, 6],
      [6, 6],
      [6, 4],
      [4, 4],
    ],
  ],
};

// A "U": the gap between its arms is outside, though points on both sides are inside.
const uShape: Polygon = {
  type: "Polygon",
  coordinates: [
    [
      [0, 0],
      [9, 0],
      [9, 9],
      [6, 9],
      [6, 3],
      [3, 3],
      [3, 9],
      [0, 9],
      [0, 0],
    ],
  ],
};

// Two separate islands.
const twoIslands: MultiPolygon = {
  type: "MultiPolygon",
  coordinates: [
    [
      [
        [0, 0],
        [2, 0],
        [2, 2],
        [0, 2],
        [0, 0],
      ],
    ],
    [
      [
        [5, 5],
        [7, 5],
        [7, 7],
        [5, 7],
        [5, 5],
      ],
    ],
  ],
};

describe("isPointInShape", () => {
  it("finds a point inside a polygon", () => {
    expect(isPointInShape([2, 2], squareWithHole)).toBe(true);
  });

  it("finds a point outside a polygon, on every side", () => {
    expect(isPointInShape([-1, 5], squareWithHole)).toBe(false);
    expect(isPointInShape([11, 5], squareWithHole)).toBe(false);
    expect(isPointInShape([5, -1], squareWithHole)).toBe(false);
    expect(isPointInShape([5, 11], squareWithHole)).toBe(false);
  });

  it("counts a point in a hole as outside", () => {
    expect(isPointInShape([5, 5], squareWithHole)).toBe(false);
  });

  it("handles a shape that bends back on itself", () => {
    expect(isPointInShape([4.5, 6], uShape)).toBe(false); // between the arms
    expect(isPointInShape([1.5, 6], uShape)).toBe(true); // left arm
    expect(isPointInShape([7.5, 6], uShape)).toBe(true); // right arm
  });

  it("checks every island of a MultiPolygon", () => {
    expect(isPointInShape([1, 1], twoIslands)).toBe(true);
    expect(isPointInShape([6, 6], twoIslands)).toBe(true);
    expect(isPointInShape([3.5, 3.5], twoIslands)).toBe(false); // between them
  });

  it("gives the same answer whichever way the ring winds", () => {
    const clockwiseSquare: Polygon = {
      type: "Polygon",
      coordinates: [
        [
          [0, 0],
          [0, 10],
          [10, 10],
          [10, 0],
          [0, 0],
        ],
      ],
    };
    expect(isPointInShape([5, 5], clockwiseSquare)).toBe(true);
  });
});
