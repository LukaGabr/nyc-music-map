import { describe, expect, it } from "vitest";
import { createTestPlace } from "../test/createTestPlace";
import { placesToGeoJson } from "./placesToGeoJson";
import { buildSelectedClusterBadges } from "./selectedClusterBadge";

const clusterSettings = { radiusPixels: 30, maxZoom: 14 };

// Two places about 60 meters apart, one about 3 kilometers away, and one in Los Angeles.
const places = [
  createTestPlace({ id: "corner", latitude: 40.7332, longitude: -73.9989 }),
  createTestPlace({ id: "next-door", latitude: 40.7335, longitude: -73.9995 }),
  createTestPlace({ id: "across-town", latitude: 40.76, longitude: -73.98 }),
  createTestPlace({ id: "far-away", latitude: 34.05, longitude: -118.24 }),
];

function getPlaceCountAtZoom(selectedPlaceId: string | null, zoomLevel: number) {
  const badges = buildSelectedClusterBadges(
    placesToGeoJson(places, selectedPlaceId),
    clusterSettings,
  );
  return badges.features.find((badge) => badge.properties.zoomLevel === zoomLevel)?.properties
    .placeCount;
}

describe("buildSelectedClusterBadges", () => {
  it("counts every place in the selected place's cluster, more of them farther out", () => {
    expect(getPlaceCountAtZoom("corner", 14)).toBe(2);
    expect(getPlaceCountAtZoom("corner", 9)).toBe(3);
    expect(getPlaceCountAtZoom("corner", 0)).toBe(3);
  });

  it("has no badge at zoom levels where the selected place is on its own", () => {
    expect(getPlaceCountAtZoom("across-town", 14)).toBeUndefined();
    expect(getPlaceCountAtZoom("far-away", 5)).toBeUndefined();
  });

  it("has no badge past the last zoom level that merges pins", () => {
    expect(getPlaceCountAtZoom("corner", 15)).toBeUndefined();
  });

  it("puts every badge on the selected place, not on the cluster's center", () => {
    const badges = buildSelectedClusterBadges(placesToGeoJson(places, "corner"), clusterSettings);
    expect(badges.features.length).toBeGreaterThan(0);
    for (const badge of badges.features) {
      expect(badge.geometry.coordinates).toEqual([-73.9989, 40.7332]);
    }
  });

  it("has no badges when nothing is selected", () => {
    expect(buildSelectedClusterBadges(placesToGeoJson(places), clusterSettings).features).toEqual(
      [],
    );
  });
});
