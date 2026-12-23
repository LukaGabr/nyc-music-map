import { LngLatBounds } from "maplibre-gl";
import type { Neighborhood, NeighborhoodShapeCollection } from "../types/place";
import { polygonsOf } from "./mapFog";

// The box around all the selected neighborhoods' shapes together, or null when none are
// selected. MapLibre's own box type, so it can go straight to the map's camera.
export function findSelectedNeighborhoodsBounds(
  selectedNeighborhoods: readonly Neighborhood[],
  neighborhoodShapes: NeighborhoodShapeCollection,
): LngLatBounds | null {
  const selectedNames: readonly string[] = selectedNeighborhoods;
  const borderPoints = neighborhoodShapes.features
    .filter((shape) => selectedNames.includes(shape.properties.name))
    .flatMap((shape) => polygonsOf(shape.geometry).flat(2));

  const bounds = new LngLatBounds();
  for (const [longitude, latitude] of borderPoints) bounds.extend([longitude, latitude]);
  return bounds.isEmpty() ? null : bounds;
}
