import type { MultiPolygon, Polygon, Position } from "geojson";
import { describe, expect, it } from "vitest";
import type { NeighborhoodShapeCollection } from "../types/place";
import {
  buildFogAroundShapes,
  buildNeighborhoodFog,
  chooseVisibleFog,
  isRingCounterclockwise,
} from "./mapFog";

// A closed counter-clockwise square with its lower-left corner at (x, y).
function counterclockwiseSquare(x: number, y: number, size = 1): Position[] {
  return [
    [x, y],
    [x + size, y],
    [x + size, y + size],
    [x, y + size],
    [x, y],
  ];
}

function createShapes(
  ...shapes: { name: string; geometry: Polygon | MultiPolygon }[]
): NeighborhoodShapeCollection {
  return {
    type: "FeatureCollection",
    features: shapes.map(({ name, geometry }) => ({
      type: "Feature",
      properties: { name },
      geometry,
    })),
  };
}

// Side by side, sharing the edge x = 1, like two neighbors on a border street.
const eastVillageSquare = counterclockwiseSquare(0, 0);
const greenwichVillageSquare = counterclockwiseSquare(1, 0);
const testShapes = createShapes(
  { name: "East Village", geometry: { type: "Polygon", coordinates: [eastVillageSquare] } },
  {
    name: "Greenwich Village",
    geometry: { type: "Polygon", coordinates: [greenwichVillageSquare] },
  },
);

// The fog's polygons: [0] is the world with its holes, any others are fog islands.
function fogPolygons(fog: ReturnType<typeof buildNeighborhoodFog>): Position[][][] {
  return fog.features[0].geometry.coordinates;
}

describe("isRingCounterclockwise", () => {
  it("recognizes both directions", () => {
    expect(isRingCounterclockwise(counterclockwiseSquare(0, 0))).toBe(true);
    expect(isRingCounterclockwise(counterclockwiseSquare(0, 0).reverse())).toBe(false);
  });
});

describe("buildNeighborhoodFog", () => {
  it("has no fog when nothing is selected", () => {
    expect(buildNeighborhoodFog([], testShapes)).toEqual({
      type: "FeatureCollection",
      features: [],
    });
  });

  it("covers the world with one clockwise hole for one neighborhood", () => {
    // Act
    const [[worldRing, ...holes], ...islands] = fogPolygons(
      buildNeighborhoodFog(["East Village"], testShapes),
    );

    // Assert
    expect(isRingCounterclockwise(worldRing)).toBe(true);
    expect(worldRing).toContainEqual([-180, -85.0511]);
    expect(worldRing).toContainEqual([180, 85.0511]);
    expect(holes).toEqual([[...eastVillageSquare].reverse()]);
    expect(islands).toEqual([]);
  });

  it("gives two neighbors two separate clockwise holes that share their border", () => {
    // Act
    const [[, ...holes]] = fogPolygons(
      buildNeighborhoodFog(["East Village", "Greenwich Village"], testShapes),
    );

    // Assert
    expect(holes).toHaveLength(2);
    for (const hole of holes) expect(isRingCounterclockwise(hole)).toBe(false);
    expect(holes[0]).toContainEqual([1, 0]);
    expect(holes[1]).toContainEqual([1, 0]);
  });

  it("ignores neighborhoods that aren't selected", () => {
    const [[, ...holes]] = fogPolygons(buildNeighborhoodFog(["Greenwich Village"], testShapes));
    expect(holes).toEqual([[...greenwichVillageSquare].reverse()]);
  });

  // Like East Village and its piers.
  it("makes a hole for every part of a MultiPolygon neighborhood", () => {
    // Arrange
    const shapes = createShapes({
      name: "East Village",
      geometry: {
        type: "MultiPolygon",
        coordinates: [[counterclockwiseSquare(0, 0)], [counterclockwiseSquare(5, 5, 0.1)]],
      },
    });

    // Act
    const [[, ...holes]] = fogPolygons(buildNeighborhoodFog(["East Village"], shapes));

    // Assert
    expect(holes).toHaveLength(2);
    for (const hole of holes) expect(isRingCounterclockwise(hole)).toBe(false);
  });

  // Like West Village's small hole near 14th Street.
  it("fogs a neighborhood's own hole again, as a counter-clockwise island", () => {
    // Arrange
    const innerHoleClockwise = counterclockwiseSquare(0.4, 0.4, 0.2).reverse();
    const shapes = createShapes({
      name: "West Village",
      geometry: {
        type: "Polygon",
        coordinates: [counterclockwiseSquare(0, 0), innerHoleClockwise],
      },
    });

    // Act
    const [, ...islands] = fogPolygons(buildNeighborhoodFog(["West Village"], shapes));

    // Assert
    expect(islands).toEqual([[[...innerHoleClockwise].reverse()]]);
    expect(isRingCounterclockwise(islands[0][0])).toBe(true);
  });

  it("makes holes clockwise even when the input ring is already clockwise", () => {
    // Arrange
    const clockwiseSquare = counterclockwiseSquare(0, 0).reverse();
    const shapes = createShapes({
      name: "East Village",
      geometry: { type: "Polygon", coordinates: [clockwiseSquare] },
    });

    // Act
    const [[, hole]] = fogPolygons(buildNeighborhoodFog(["East Village"], shapes));

    // Assert
    expect(hole).toEqual(clockwiseSquare);
  });

  it("doesn't change the input shapes", () => {
    const shapesBefore = structuredClone(testShapes);
    buildNeighborhoodFog(["East Village", "Greenwich Village"], testShapes);
    expect(testShapes).toEqual(shapesBefore);
  });
});

describe("buildFogAroundShapes", () => {
  it("fogs the whole map when there are no shapes", () => {
    // Act
    const polygons = fogPolygons(buildFogAroundShapes([]));

    // Assert: one polygon, the world, with no holes.
    expect(polygons).toHaveLength(1);
    expect(polygons[0]).toHaveLength(1);
  });

  // Like the city outline: separate islands, one with a hole (water by Pier 57).
  it("makes a hole for every island and fogs each island's own hole again", () => {
    // Arrange
    const innerHoleClockwise = counterclockwiseSquare(0.4, 0.4, 0.2).reverse();
    const cityLikeShape: MultiPolygon = {
      type: "MultiPolygon",
      coordinates: [
        [counterclockwiseSquare(0, 0), innerHoleClockwise],
        [counterclockwiseSquare(3, 3)],
      ],
    };

    // Act
    const [[worldRing, ...holes], ...islands] = fogPolygons(buildFogAroundShapes([cityLikeShape]));

    // Assert
    expect(isRingCounterclockwise(worldRing)).toBe(true);
    expect(holes).toHaveLength(2);
    for (const hole of holes) expect(isRingCounterclockwise(hole)).toBe(false);
    expect(islands).toEqual([[[...innerHoleClockwise].reverse()]]);
  });
});

describe("chooseVisibleFog", () => {
  it("shows the city fog when no neighborhood is selected and the outline has loaded", () => {
    expect(chooseVisibleFog({ selectedNeighborhoods: [], isCityOutlineLoaded: true })).toBe("city");
  });

  it("shows no fog when no neighborhood is selected and the outline hasn't loaded", () => {
    expect(chooseVisibleFog({ selectedNeighborhoods: [], isCityOutlineLoaded: false })).toBe(
      "none",
    );
  });

  it("shows the neighborhood fog when neighborhoods are selected, loaded or not", () => {
    for (const isCityOutlineLoaded of [true, false]) {
      expect(
        chooseVisibleFog({ selectedNeighborhoods: ["East Village"], isCityOutlineLoaded }),
      ).toBe("neighborhood");
    }
  });
});
