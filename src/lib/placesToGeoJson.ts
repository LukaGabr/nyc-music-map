import type { FeatureCollection, Point } from "geojson";
import type { Place, PlaceCategory } from "../types/place";

// The data each map feature carries. Kept small on purpose: the map only needs
// enough to color the pin, to look the full place up again when it's clicked, and to
// know which cluster holds the selected place.
export interface PlaceFeatureProperties {
  id: string;
  category: PlaceCategory;
  isSelected: boolean;
}

export type PlaceFeatureCollection = FeatureCollection<Point, PlaceFeatureProperties>;

// Converts places into GeoJSON, the standard format map libraries read.
// Pure function: no MapLibre, no side effects, same input always gives the same output,
// which makes it easy to unit-test.
export function placesToGeoJson(
  places: Place[],
  selectedPlaceId: string | null = null,
): PlaceFeatureCollection {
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
        isSelected: place.id === selectedPlaceId,
      },
    })),
  };
}
