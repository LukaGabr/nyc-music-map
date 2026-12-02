import { describe, expect, it } from "vitest";
import {
  BOROUGHS,
  DECADES,
  GENRES,
  NEIGHBORHOODS,
  PLACE_CATEGORIES,
  PLACE_STATUSES,
  type Place,
} from "../types/place";
import { places } from "./places";

// These tests check the DATA, not code: they catch typos and mistakes in places.ts
// (a flipped coordinate, a duplicate id, an http link) before they reach the map.
// TypeScript already rejects unknown categories, genres etc. in a .ts file, but the
// list checks below keep protecting you if the data ever moves to JSON or a CMS.

// A box around the five boroughs. A pin outside it is almost certainly a typo
// or a latitude/longitude mix-up.
const NEW_YORK_CITY_BOUNDS = {
  minimumLatitude: 40.47,
  maximumLatitude: 40.93,
  minimumLongitude: -74.27,
  maximumLongitude: -73.68,
};

// Text fields that must contain real text (not empty, not just spaces).
const REQUIRED_TEXT_FIELDS = [
  "id",
  "name",
  "address",
  "shortDescription",
  "story",
] as const satisfies readonly (keyof Place)[];

// A place is in one neighborhood; a second is allowed only when it sits right on the
// border street between two (e.g. CBGB on the Bowery). More than two is a data mistake.
const MAXIMUM_NEIGHBORHOODS_PER_PLACE = 2;

function isHttpsUrl(possibleUrl: string): boolean {
  try {
    return new URL(possibleUrl).protocol === "https:";
  } catch {
    return false;
  }
}

describe("places data", () => {
  it("contains at least one place", () => {
    expect(places.length).toBeGreaterThan(0);
  });

  it("uses a different id for every place", () => {
    // Arrange
    const placeIds = places.map((place) => place.id);

    // Act
    const duplicateIds = placeIds.filter(
      (placeId, placeIndex) => placeIds.indexOf(placeId) !== placeIndex,
    );

    // Assert: listing the duplicates gives a useful failure message.
    expect(duplicateIds).toEqual([]);
  });

  // One group of tests per place, named after its id, so a failure says which place.
  describe.each(places)("$id", (place) => {
    it("has coordinates inside New York City", () => {
      expect(place.latitude).toBeGreaterThanOrEqual(NEW_YORK_CITY_BOUNDS.minimumLatitude);
      expect(place.latitude).toBeLessThanOrEqual(NEW_YORK_CITY_BOUNDS.maximumLatitude);
      expect(place.longitude).toBeGreaterThanOrEqual(NEW_YORK_CITY_BOUNDS.minimumLongitude);
      expect(place.longitude).toBeLessThanOrEqual(NEW_YORK_CITY_BOUNDS.maximumLongitude);
    });

    it.each(REQUIRED_TEXT_FIELDS)("has a non-empty %s", (fieldName) => {
      expect(place[fieldName].trim()).not.toBe("");
    });

    it("has at least one source", () => {
      expect(place.sources.length).toBeGreaterThan(0);
    });

    // A place with no genres or no decades disappears as soon as any genre or decade
    // filter is on (filterByValues drops places with no values), so every place needs one.
    it("has at least one genre", () => {
      expect(place.genres.length).toBeGreaterThan(0);
    });

    it("has at least one decade", () => {
      expect(place.decades.length).toBeGreaterThan(0);
    });

    // Same reason as genres and decades: with no neighborhood, a place would vanish
    // as soon as a neighborhood filter is on.
    it("has one or two neighborhoods", () => {
      expect(place.neighborhoods.length).toBeGreaterThanOrEqual(1);
      expect(place.neighborhoods.length).toBeLessThanOrEqual(MAXIMUM_NEIGHBORHOODS_PER_PLACE);
    });

    it("lists each neighborhood only once", () => {
      // Act
      const duplicateNeighborhoods = place.neighborhoods.filter(
        (neighborhood, neighborhoodIndex) =>
          place.neighborhoods.indexOf(neighborhood) !== neighborhoodIndex,
      );

      // Assert: listing the duplicates gives a useful failure message.
      expect(duplicateNeighborhoods).toEqual([]);
    });

    it("gives every source a label and an https URL", () => {
      for (const source of place.sources) {
        expect(source.label.trim()).not.toBe("");
        expect(isHttpsUrl(source.url), `source URL "${source.url}"`).toBe(true);
      }
    });

    it("uses an https music link, if it has one", () => {
      if (place.musicLink === undefined) return;
      expect(isHttpsUrl(place.musicLink), `music link "${place.musicLink}"`).toBe(true);
    });

    it("only uses allowed category, status and borough values", () => {
      expect(PLACE_CATEGORIES).toContain(place.category);
      expect(PLACE_STATUSES).toContain(place.status);
      expect(BOROUGHS).toContain(place.borough);
    });

    it("only uses allowed genres and decades", () => {
      for (const genre of place.genres) {
        expect(GENRES).toContain(genre);
      }
      for (const decade of place.decades) {
        expect(DECADES).toContain(decade);
      }
    });

    // TypeScript already rejects unknown names in places.ts; this keeps protecting the
    // data if it ever comes from JSON or Firestore.
    it("only uses official neighborhood names", () => {
      for (const neighborhood of place.neighborhoods) {
        expect(NEIGHBORHOODS, `neighborhood "${neighborhood}"`).toContain(neighborhood);
      }
    });
  });
});
