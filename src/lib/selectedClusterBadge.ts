import { Supercluster } from "@maplibre/geojson-vt";
import type { FeatureCollection, Point } from "geojson";
import type { PlaceFeatureCollection } from "./placesToGeoJson";

export interface ClusterSettings {
  // How close pins must be to merge, in pixels.
  radiusPixels: number;
  // The last whole zoom level that still merges pins.
  maxZoom: number;
}

export interface SelectedClusterBadgeProperties {
  // The whole zoom level this badge is for.
  zoomLevel: number;
  // How many places the selected place's cluster holds at that zoom level.
  placeCount: number;
}

export type SelectedClusterBadgeCollection = FeatureCollection<
  Point,
  SelectedClusterBadgeProperties
>;

// MapLibre's map tiles are 512 pixels wide, and it measures the cluster radius on them.
const TILE_SIZE_PIXELS = 512;
const WHOLE_WORLD: [number, number, number, number] = [-180, -90, 180, 90];

// The count badges for the selected pin: one point per whole zoom level where the selected
// place is inside a cluster, all at the selected place's own position. The map shows only
// the one for the current zoom level. Empty if nothing is selected or nothing merges.
//
// It groups the places the same way MapLibre groups them on the map, so the counts match.
// But MapLibre ships its own copy of this clustering code, so its version and our package's
// can drift apart: after updating either one, recheck the badges against the real clusters.
//
// Knowing the counts in advance means nothing has to be copied from the map while it
// zooms, so a badge can't show an old count.
export function buildSelectedClusterBadges(
  placeFeatures: PlaceFeatureCollection,
  clusterSettings: ClusterSettings,
): SelectedClusterBadgeCollection {
  const badges: SelectedClusterBadgeCollection = { type: "FeatureCollection", features: [] };
  const selectedFeature = placeFeatures.features.find((feature) => feature.properties.isSelected);
  if (!selectedFeature) return badges;

  const clusterIndex = new Supercluster({
    radius: clusterSettings.radiusPixels,
    extent: TILE_SIZE_PIXELS,
    maxZoom: clusterSettings.maxZoom,
    // A cluster is selected if any place in it is.
    map: (properties) => ({ isSelected: properties?.isSelected === true }),
    reduce: (clusterProperties, properties) => {
      clusterProperties.isSelected ||= properties.isSelected;
    },
  });
  clusterIndex.load(placeFeatures.features);

  for (let zoomLevel = 0; zoomLevel <= clusterSettings.maxZoom; zoomLevel++) {
    const selectedCluster = clusterIndex
      .getClusters(WHOLE_WORLD, zoomLevel)
      .find((feature) => feature.properties?.cluster && feature.properties.isSelected);
    if (!selectedCluster) continue;
    badges.features.push({
      type: "Feature",
      geometry: selectedFeature.geometry,
      properties: { zoomLevel, placeCount: Number(selectedCluster.properties?.point_count) },
    });
  }
  return badges;
}
