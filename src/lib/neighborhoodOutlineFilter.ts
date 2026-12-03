import type { Neighborhood } from "../types/place";

// The property each shape in src/data/neighborhoodBoundaries.geojson keeps its official
// name in (set by the mapshaper command in the README).
export const NEIGHBORHOOD_NAME_PROPERTY = "name";

// A MapLibre filter expression: "is this shape's name one of these?"
export type SelectedNeighborhoodsFilter = [
  "in",
  ["get", typeof NEIGHBORHOOD_NAME_PROPERTY],
  ["literal", Neighborhood[]],
];

// Builds the filter that shows only the selected neighborhoods' shapes. With nothing
// selected it's "in an empty list", which matches no shape, so no outlines show.
// "literal" tells MapLibre the list is plain data; without it, MapLibre would try to
// read ["East Village", ...] as an expression. The list is copied, so the filter never
// shares an array with React state.
export function buildSelectedNeighborhoodsFilter(
  selectedNeighborhoods: readonly Neighborhood[],
): SelectedNeighborhoodsFilter {
  return ["in", ["get", NEIGHBORHOOD_NAME_PROPERTY], ["literal", [...selectedNeighborhoods]]];
}
