import { describe, expect, it } from "vitest";
import { createTestPlace } from "../test/createTestPlace";
import type { Genre, Place } from "../types/place";
import { filterByCategory } from "./filterByCategory";
import { filterByValues } from "./filterByValues";

describe("filterByValues", () => {
  const cbgb = createTestPlace({
    id: "cbgb",
    category: "venue",
    genres: ["punk", "new wave", "rock"],
    decades: ["1970s", "1980s"],
  });
  const electricLady = createTestPlace({
    id: "electric-lady",
    category: "studio",
    genres: ["rock", "soul"],
    decades: ["1970s", "2020s"],
  });
  const villageVanguard = createTestPlace({
    id: "village-vanguard",
    category: "venue",
    genres: ["jazz"],
    decades: ["1950s", "1960s"],
  });
  const washingtonSquare = createTestPlace({
    id: "washington-square",
    category: "historic_spot",
    genres: ["folk"],
    decades: ["1950s", "1960s"],
  });
  const allPlaces = [cbgb, electricLady, villageVanguard, washingtonSquare];

  // The value getters used below, named so each test reads like a sentence.
  const getGenres = (place: Place) => place.genres;
  const getDecades = (place: Place) => place.decades;

  // Helper: compare results by id, so failure messages are short and readable.
  const idsOf = (places: { id: string }[]) => places.map((place) => place.id);

  it("returns every place, as the same array, when nothing is selected", () => {
    expect(filterByValues(allPlaces, [], getGenres)).toBe(allPlaces);
  });

  it("keeps only the places that have the one selected value", () => {
    // Act
    const results = filterByValues(allPlaces, ["jazz"], getGenres);

    // Assert
    expect(idsOf(results)).toEqual(["village-vanguard"]);
  });

  it("keeps places that have any of several selected values", () => {
    expect(idsOf(filterByValues(allPlaces, ["jazz", "folk"], getGenres))).toEqual([
      "village-vanguard",
      "washington-square",
    ]);
  });

  it("keeps a place with several values when just one of them is selected", () => {
    // CBGB is punk, new wave and rock; selecting only "new wave" still keeps it.
    expect(idsOf(filterByValues(allPlaces, ["new wave"], getGenres))).toEqual(["cbgb"]);
  });

  it("returns an empty list when no place has a selected value", () => {
    expect(filterByValues(allPlaces, ["disco"], getGenres)).toEqual([]);
  });

  it("returns an empty list for an empty list of places", () => {
    expect(filterByValues([], ["rock"], getGenres)).toEqual([]);
  });

  it("drops a place with no values while a filter is on", () => {
    // Arrange
    const placeWithoutGenres = createTestPlace({ id: "no-genres", genres: [] });

    // Act
    const results = filterByValues([placeWithoutGenres, cbgb], ["rock"], getGenres);

    // Assert
    expect(idsOf(results)).toEqual(["cbgb"]);
  });

  it("keeps a place with no values when nothing is selected", () => {
    const placeWithoutGenres = createTestPlace({ id: "no-genres", genres: [] });
    expect(idsOf(filterByValues([placeWithoutGenres], [], getGenres))).toEqual(["no-genres"]);
  });

  it("keeps the original order of the places, not the order of the selected values", () => {
    // Arrange: places in a different order, values listed "backwards".
    const reorderedPlaces = [washingtonSquare, electricLady, villageVanguard, cbgb];

    // Act
    const results = filterByValues(reorderedPlaces, ["punk", "jazz", "soul", "folk"], getGenres);

    // Assert
    expect(idsOf(results)).toEqual([
      "washington-square",
      "electric-lady",
      "village-vanguard",
      "cbgb",
    ]);
  });

  it("does not change the places or the selected values it is given", () => {
    // Arrange
    const selectedGenres: Genre[] = ["rock", "jazz"];
    const placesBefore = structuredClone(allPlaces);
    const selectedGenresBefore = [...selectedGenres];

    // Act
    filterByValues(allPlaces, selectedGenres, getGenres);

    // Assert
    expect(allPlaces).toEqual(placesBefore);
    expect(selectedGenres).toEqual(selectedGenresBefore);
  });

  it("treats a value listed twice the same as listed once", () => {
    expect(filterByValues(allPlaces, ["rock", "rock"], getGenres)).toEqual(
      filterByValues(allPlaces, ["rock"], getGenres),
    );
  });

  it("works with decades as the values", () => {
    expect(idsOf(filterByValues(allPlaces, ["1950s"], getDecades))).toEqual([
      "village-vanguard",
      "washington-square",
    ]);
  });

  it("works with a single-value field wrapped in a list", () => {
    expect(idsOf(filterByValues(allPlaces, ["studio"], (place) => [place.category]))).toEqual([
      "electric-lady",
    ]);
  });

  // AND across filters: venue AND 1970s. Running one filter on the other's results
  // must give the same places whichever runs first.
  it("combines with filterByCategory as AND, in either order", () => {
    // Act
    const categoryThenDecade = filterByValues(
      filterByCategory(allPlaces, ["venue"]),
      ["1970s"],
      getDecades,
    );
    const decadeThenCategory = filterByCategory(filterByValues(allPlaces, ["1970s"], getDecades), [
      "venue",
    ]);

    // Assert: only CBGB is both a venue and from the 1970s.
    expect(idsOf(categoryThenDecade)).toEqual(["cbgb"]);
    expect(decadeThenCategory).toEqual(categoryThenDecade);
  });

  // Checked by TypeScript when `npm run build` type-checks this file, not at test run
  // time: @ts-expect-error fails the build if the line below does NOT have a type error.
  it("rejects a misspelled value at compile time", () => {
    // @ts-expect-error "punkk" is not a Genre
    expect(filterByValues(allPlaces, ["punkk"], getGenres)).toEqual([]);
  });
});
