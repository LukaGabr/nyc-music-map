import type { FeatureCollection, Point } from "geojson";
import type { Place, PlaceCategory } from "../types/place";

// The data each map feature carries. Kept small on purpose: the map only needs
// enough to color the pin and to look the full place up again when it's clicked.
export interface PlaceFeatureProperties {
  id: string;
  category: PlaceCategory;
}

export type PlaceFeatureCollection = FeatureCollection<Point, PlaceFeatureProperties>;

// Converts places into GeoJSON, the standard format map libraries read.
// Pure function: no MapLibre, no side effects, same input always gives the same output,
// which makes it easy to unit-test.
export function placesToGeoJson(places: Place[]): PlaceFeatureCollection {
  return {
    type: "FeatureCollection",
    features: places.map((place) => ({
      type: "Feature",
      geometry: {
        type: "Point",
        // GeoJSON, like MapLibre, puts longitude first.
        coordinates: [place.longitude, place.latitude],
      },
      properties: {
        id: place.id,
        category: place.category,
      },
    })),
  };
}
