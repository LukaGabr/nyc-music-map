import type { NeighborhoodShapeCollection } from "../types/place";
// "?raw": Vite puts the file's text into the bundle as a string.
import neighborhoodBoundariesText from "./neighborhoodBoundaries.geojson?raw";

// The shape of every neighborhood in NEIGHBORHOODS (see the README for its source).
// Bundled with the app (about 12 KB, 3 KB gzipped) instead of fetched: the map's
// outlines and fog both use it, and the fog reads its coordinates in our own code. One
// copy, ready the moment the map loads, with no loading or error state to handle.
// The data test (neighborhoodBoundaries.test.ts) checks what this type promises.
export const neighborhoodBoundaries = JSON.parse(
  neighborhoodBoundariesText,
) as NeighborhoodShapeCollection;
