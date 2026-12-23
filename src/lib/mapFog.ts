import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from "geojson";
import type { Neighborhood, NeighborhoodShapeCollection } from "../types/place";

// The whole map, counter-clockwise. 85.0511° is where the Web Mercator map ends, so the
// fog reaches its very top and bottom edges.
const WEB_MERCATOR_MAXIMUM_LATITUDE = 85.0511;
const WORLD_RING: Position[] = [
  [-180, -WEB_MERCATOR_MAXIMUM_LATITUDE],
  [180, -WEB_MERCATOR_MAXIMUM_LATITUDE],
  [180, WEB_MERCATOR_MAXIMUM_LATITUDE],
  [-180, WEB_MERCATOR_MAXIMUM_LATITUDE],
  [-180, -WEB_MERCATOR_MAXIMUM_LATITUDE],
];

export type FogFeatureCollection = FeatureCollection<MultiPolygon>;

// Whether a closed ring (first point repeated at the end) runs counter-clockwise, using
// the "shoelace" formula: its signed area is positive for counter-clockwise rings.
export function isRingCounterclockwise(ring: readonly Position[]): boolean {
  let twiceSignedArea = 0;
  for (let pointIndex = 0; pointIndex < ring.length - 1; pointIndex++) {
    const [currentLongitude, currentLatitude] = ring[pointIndex];
    const [nextLongitude, nextLatitude] = ring[pointIndex + 1];
    twiceSignedArea += currentLongitude * nextLatitude - nextLongitude * currentLatitude;
  }
  return twiceSignedArea > 0;
}

// A copy of the ring running the asked-for way (reversed only if needed).
function withWinding(ring: readonly Position[], counterclockwise: boolean): Position[] {
  return isRingCounterclockwise(ring) === counterclockwise ? [...ring] : [...ring].reverse();
}

// A shape's polygons, whether it's one Polygon or a MultiPolygon (e.g. a neighborhood
// with piers). Each polygon is [outer ring, ...its holes].
export function polygonsOf(geometry: Polygon | MultiPolygon): Position[][][] {
  return geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
}

// Fog over the whole map, with a clear hole for each of the given shapes (selected
// neighborhoods, or the whole city). No shapes: the whole map is fogged.
// MapLibre tells holes from outer rings by winding: a ring wound the opposite way from
// the first ring is a hole. So the world runs counter-clockwise (as GeoJSON asks), every
// hole clockwise, whatever way the input rings run.
// Shapes that touch (two selected neighbors) give holes that share a border; they're
// kept as separate holes (no merging needed, see MapView's fog layers).
export function buildFogAroundShapes(
  clearShapes: readonly (Polygon | MultiPolygon)[],
): FogFeatureCollection {
  const clearPolygons = clearShapes.flatMap((shape) => polygonsOf(shape));

  // Each polygon's outer ring becomes a clear hole in the fog.
  const fogHoles = clearPolygons.map(([outerRing]) => withWinding(outerRing, false));
  // A shape's own holes (land or water that isn't part of it) are fogged again: each
  // one becomes a small fog island inside the clear area.
  const fogIslands = clearPolygons.flatMap(([, ...innerRings]) =>
    innerRings.map((innerRing) => [withWinding(innerRing, true)]),
  );

  const fogFeature: Feature<MultiPolygon> = {
    type: "Feature",
    properties: {},
    geometry: { type: "MultiPolygon", coordinates: [[WORLD_RING, ...fogHoles], ...fogIslands] },
  };
  return { type: "FeatureCollection", features: [fogFeature] };
}

// Fog over everything except the selected neighborhoods.
// Nothing selected: no fog at all (an empty collection).
export function buildNeighborhoodFog(
  selectedNeighborhoods: readonly Neighborhood[],
  neighborhoodShapes: NeighborhoodShapeCollection,
): FogFeatureCollection {
  if (selectedNeighborhoods.length === 0) return { type: "FeatureCollection", features: [] };
  const selectedNames: readonly string[] = selectedNeighborhoods;
  return buildFogAroundShapes(
    neighborhoodShapes.features
      .filter((shape) => selectedNames.includes(shape.properties.name))
      .map((shape) => shape.geometry),
  );
}

// Which of the map's two fogs to show. Never both, so they can't stack into a darker
// fog. Selected neighborhoods win; otherwise the city fog, once its outline has loaded;
// until then (or if loading failed), none.
export type VisibleFog = "neighborhood" | "city" | "none";

export function chooseVisibleFog({
  selectedNeighborhoods,
  isCityOutlineLoaded,
}: {
  selectedNeighborhoods: readonly Neighborhood[];
  isCityOutlineLoaded: boolean;
}): VisibleFog {
  if (selectedNeighborhoods.length > 0) return "neighborhood";
  return isCityOutlineLoaded ? "city" : "none";
}
