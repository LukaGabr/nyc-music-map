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
function polygonsOf(geometry: Polygon | MultiPolygon): Position[][][] {
  return geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
}

// Fog over the whole map, with a clear hole for each selected neighborhood.
// Nothing selected: no fog at all (an empty collection).
// MapLibre tells holes from outer rings by winding: a ring wound the opposite way from
// the first ring is a hole. So the world runs counter-clockwise (as GeoJSON asks), every
// hole clockwise, whatever way the input rings run.
// Two selected neighbors give two holes that share a border; they're kept as separate
// holes (no merging needed, see MapView's fog layer).
export function buildNeighborhoodFog(
  selectedNeighborhoods: readonly Neighborhood[],
  neighborhoodShapes: NeighborhoodShapeCollection,
): FogFeatureCollection {
  if (selectedNeighborhoods.length === 0) return { type: "FeatureCollection", features: [] };

  const selectedNames: readonly string[] = selectedNeighborhoods;
  const selectedPolygons = neighborhoodShapes.features
    .filter((shape) => selectedNames.includes(shape.properties.name))
    .flatMap((shape) => polygonsOf(shape.geometry));

  // Each selected polygon's outer ring becomes a clear hole in the fog.
  const fogHoles = selectedPolygons.map(([outerRing]) => withWinding(outerRing, false));
  // A neighborhood's own holes (land that isn't part of it) are fogged again: each one
  // becomes a small fog island inside the clear area.
  const fogIslands = selectedPolygons.flatMap(([, ...innerRings]) =>
    innerRings.map((innerRing) => [withWinding(innerRing, true)]),
  );

  const fogFeature: Feature<MultiPolygon> = {
    type: "Feature",
    properties: {},
    geometry: { type: "MultiPolygon", coordinates: [[WORLD_RING, ...fogHoles], ...fogIslands] },
  };
  return { type: "FeatureCollection", features: [fogFeature] };
}
