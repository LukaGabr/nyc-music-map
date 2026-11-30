import { describe, expect, it } from "vitest";
import { createTestPlace } from "../test/createTestPlace";
import { DECADES } from "../types/place";
import { filterByDecadeRange } from "./filterByDecadeRange";

describe("filterByDecadeRange", () => {
  const folkClub = createTestPlace({ id: "folk-club", decades: ["1950s"] });
  const albumCover = createTestPlace({ id: "album-cover", decades: ["1960s", "1970s"] });
  const punkClub = createTestPlace({ id: "punk-club", decades: ["1980s"] });
  const modernStudio = createTestPlace({ id: "modern-studio", decades: ["2010s", "2020s"] });
  const allPlaces = [folkClub, albumCover, punkClub, modernStudio];

  // The first and last decades in the list, so these tests keep working if decades are added.
  const firstDecade = DECADES[0];
  const lastDecade = DECADES[DECADES.length - 1];

  // Helper: compare results by id, so failure messages are short and readable.
  const idsOf = (places: { id: string }[]) => places.map((place) => place.id);

  it("returns every place, as the same array, when the range covers every decade", () => {
    expect(filterByDecadeRange(allPlaces, firstDecade, lastDecade)).toBe(allPlaces);
  });

  it("keeps only the places from that decade when the range is a single decade", () => {
    // Act
    const results = filterByDecadeRange(allPlaces, "1980s", "1980s");

    // Assert
    expect(idsOf(results)).toEqual(["punk-club"]);
  });

  it("keeps a place whose decades overlap the range", () => {
    // The album cover is 1960s + 1970s; its 1970s falls inside 1970s–1990s.
    expect(idsOf(filterByDecadeRange(allPlaces, "1970s", "1990s"))).toEqual([
      "album-cover",
      "punk-club",
    ]);
  });

  it("hides a place none of whose decades fall in the range", () => {
    // The same album cover (1960s + 1970s) has nothing in 1980s–1990s.
    expect(idsOf(filterByDecadeRange(allPlaces, "1980s", "1990s"))).toEqual(["punk-club"]);
  });

  // Boundary: both ends count. 1950s (just before) and 2010s (well after) do not.
  it("includes places at the very start and the very end of the range", () => {
    expect(idsOf(filterByDecadeRange(allPlaces, "1960s", "1980s"))).toEqual([
      "album-cover",
      "punk-club",
    ]);
  });

  it("gives the same result when start and end are swapped", () => {
    expect(filterByDecadeRange(allPlaces, "1990s", "1970s")).toEqual(
      filterByDecadeRange(allPlaces, "1970s", "1990s"),
    );
  });

  it("treats a backwards full range as no filter too", () => {
    expect(filterByDecadeRange(allPlaces, lastDecade, firstDecade)).toBe(allPlaces);
  });

  it("keeps the original order of the places", () => {
    // Arrange
    const reorderedPlaces = [modernStudio, punkClub, albumCover, folkClub];

    // Act
    const results = filterByDecadeRange(reorderedPlaces, "1950s", "2010s");

    // Assert
    expect(idsOf(results)).toEqual(["modern-studio", "punk-club", "album-cover", "folk-club"]);
  });

  it("does not change the places it is given", () => {
    // Arrange
    const placesBefore = structuredClone(allPlaces);

    // Act
    filterByDecadeRange(allPlaces, "1960s", "1980s");

    // Assert
    expect(allPlaces).toEqual(placesBefore);
  });

  it("hides a place with no decades while a range is set, but keeps it for the full span", () => {
    // Arrange
    const placeWithoutDecades = createTestPlace({ id: "no-decades", decades: [] });

    // Act & Assert
    expect(filterByDecadeRange([placeWithoutDecades], "1960s", "1980s")).toEqual([]);
    expect(idsOf(filterByDecadeRange([placeWithoutDecades], firstDecade, lastDecade))).toEqual([
      "no-decades",
    ]);
  });
});
