import { describe, expect, it } from "vitest";
import { createTestPlace } from "../test/createTestPlace";
import { normalizeSearchText, searchPlaces } from "./searchPlaces";

describe("normalizeSearchText", () => {
  it("removes accents", () => {
    expect(normalizeSearchText("Café Révolution")).toBe("cafe revolution");
  });

  it("lowercases text", () => {
    expect(normalizeSearchText("CBGB")).toBe("cbgb");
  });

  it("trims and collapses spaces, tabs and newlines", () => {
    expect(normalizeSearchText("  cafe \t\n  wha  ")).toBe("cafe wha");
  });
});

describe("searchPlaces", () => {
  const cafeWha = createTestPlace({
    id: "cafe-wha",
    name: "Café Wha?",
    artists: ["Bob Dylan", "Jimi Hendrix"],
    works: [],
  });
  const electricLady = createTestPlace({
    id: "electric-lady",
    name: "Electric Lady Studios",
    artists: ["Jimi Hendrix", "Stevie Wonder"],
    works: ["Houses of the Holy (Led Zeppelin)"],
  });
  const cbgb = createTestPlace({
    id: "cbgb",
    name: "CBGB",
    artists: ["Ramones", "Patti Smith"],
    works: [],
    neighborhoods: ["East Village"],
  });
  const allPlaces = [cafeWha, electricLady, cbgb];

  // Helper: compare results by id, so failure messages are short and readable.
  const idsOf = (places: { id: string }[]) => places.map((place) => place.id);

  it("finds a place by its name", () => {
    // Act
    const results = searchPlaces(allPlaces, "electric lady");

    // Assert
    expect(idsOf(results)).toEqual(["electric-lady"]);
  });

  it("finds a place by one of its artists", () => {
    expect(idsOf(searchPlaces(allPlaces, "Patti Smith"))).toEqual(["cbgb"]);
  });

  it("finds a place by one of its works", () => {
    expect(idsOf(searchPlaces(allPlaces, "houses of the holy"))).toEqual(["electric-lady"]);
  });

  it("ignores upper and lower case", () => {
    expect(idsOf(searchPlaces(allPlaces, "rAmOnEs"))).toEqual(["cbgb"]);
  });

  it("ignores spaces around the query", () => {
    expect(idsOf(searchPlaces(allPlaces, "   cbgb   "))).toEqual(["cbgb"]);
  });

  it("treats several spaces inside the query as one", () => {
    expect(idsOf(searchPlaces(allPlaces, "bob    dylan"))).toEqual(["cafe-wha"]);
  });

  it("matches accented data with an unaccented query", () => {
    expect(idsOf(searchPlaces(allPlaces, "cafe wha"))).toEqual(["cafe-wha"]);
  });

  it("matches unaccented data with an accented query", () => {
    expect(idsOf(searchPlaces(allPlaces, "Rámones"))).toEqual(["cbgb"]);
  });

  it("matches punctuation in the data when the query includes it", () => {
    expect(idsOf(searchPlaces(allPlaces, "wha?"))).toEqual(["cafe-wha"]);
  });

  it("matches the start of a word", () => {
    expect(idsOf(searchPlaces(allPlaces, "hend"))).toEqual(["cafe-wha", "electric-lady"]);
  });

  it("matches the middle of a word", () => {
    expect(idsOf(searchPlaces(allPlaces, "zepp"))).toEqual(["electric-lady"]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(searchPlaces(allPlaces, "beyonce")).toEqual([]);
  });

  it("does not search fields other than name, artists and works", () => {
    // "East Village" is CBGB's neighborhood, which is not searched.
    expect(searchPlaces(allPlaces, "east village")).toEqual([]);
  });

  it("returns every place, as the same array, for an empty query", () => {
    expect(searchPlaces(allPlaces, "")).toBe(allPlaces);
  });

  it("returns every place, as the same array, for a query of only spaces", () => {
    expect(searchPlaces(allPlaces, "   \t ")).toBe(allPlaces);
  });

  it("keeps the original order of the places", () => {
    // Arrange: the same places in a different order.
    const reorderedPlaces = [electricLady, cbgb, cafeWha];

    // Act: "i" appears in all three (Jimi, Patti).
    const results = searchPlaces(reorderedPlaces, "i");

    // Assert
    expect(idsOf(results)).toEqual(["electric-lady", "cbgb", "cafe-wha"]);
  });

  it("does not change the array or places it is given", () => {
    // Arrange
    const placesBefore = structuredClone(allPlaces);

    // Act
    searchPlaces(allPlaces, "hendrix");

    // Assert
    expect(allPlaces).toEqual(placesBefore);
  });
});
