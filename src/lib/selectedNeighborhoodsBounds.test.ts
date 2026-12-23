import type { MultiPolygon, Polygon } from "geojson";
import { describe, expect, it } from "vitest";
import type { Neighborhood, NeighborhoodShapeCollection } from "../types/place";
import { findSelectedNeighborhoodsBounds } from "./selectedNeighborhoodsBounds";

function createShape(name: Neighborhood, geometry: Polygon | MultiPolygon) {
  return { type: "Feature" as const, properties: { name }, geometry };
}

// Simple made-up shapes, roughly where the real ones are.
const testShapes: NeighborhoodShapeCollection = {
  type: "FeatureCollection",
  features: [
    // A triangle.
    createShape("Central Park", {
      type: "Polygon",
      coordinates: [
        [
          [-73.98, 40.77],
          [-73.95, 40.79],
          [-73.96, 40.8],
          [-73.98, 40.77],
        ],
      ],
    }),
    // Two parts: the neighborhood itself and a pier to the east.
    createShape("East Village", {
      type: "MultiPolygon",
      coordinates: [
        [
          [
            [-73.99, 40.72],
            [-73.98, 40.72],
            [-73.98, 40.73],
            [-73.99, 40.72],
          ],
        ],
        [
          [
            [-73.97, 40.71],
            [-73.96, 40.71],
            [-73.96, 40.715],
            [-73.97, 40.71],
          ],
        ],
      ],
    }),
  ],
};

// The box as [[west, south], [east, north]], or undefined when there is none.
function findBoundsAsArray(selectedNeighborhoods: Neighborhood[]) {
  return findSelectedNeighborhoodsBounds(selectedNeighborhoods, testShapes)?.toArray();
}

describe("findSelectedNeighborhoodsBounds", () => {
  it("returns null when no neighborhood is selected", () => {
    expect(findSelectedNeighborhoodsBounds([], testShapes)).toBeNull();
  });

  it("returns the box around one neighborhood, ignoring the others", () => {
    expect(findBoundsAsArray(["Central Park"])).toEqual([
      [-73.98, 40.77],
      [-73.95, 40.8],
    ]);
  });

  it("covers every part of a MultiPolygon neighborhood", () => {
    expect(findBoundsAsArray(["East Village"])).toEqual([
      [-73.99, 40.71],
      [-73.96, 40.73],
    ]);
  });

  it("returns one box around two neighborhoods that are far apart", () => {
    expect(findBoundsAsArray(["East Village", "Central Park"])).toEqual([
      [-73.99, 40.71],
      [-73.95, 40.8],
    ]);
  });
});
