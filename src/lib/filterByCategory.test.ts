import { describe, expect, it } from "vitest";
import { createTestPlace } from "../test/createTestPlace";
import { PLACE_CATEGORIES, type PlaceCategory } from "../types/place";
import { filterByCategory } from "./filterByCategory";
import { searchPlaces } from "./searchPlaces";

describe("filterByCategory", () => {
  const cbgb = createTestPlace({ id: "cbgb", category: "venue", artists: ["Ramones"] });
  const electricLady = createTestPlace({
    id: "electric-lady",
    category: "studio",
    artists: ["Jimi Hendrix"],
  });
  const cafeWha = createTestPlace({
    id: "cafe-wha",
    category: "venue",
    artists: ["Bob Dylan", "Jimi Hendrix"],
  });
  const physicalGraffiti = createTestPlace({
    id: "physical-graffiti",
    category: "album_location",
    artists: ["Led Zeppelin"],
  });
  const washingtonSquare = createTestPlace({
    id: "washington-square",
    category: "historic_spot",
    artists: ["Dave Van Ronk"],
  });
  // No "residence" place on purpose, for the "no matching places" test.
  const allPlaces = [cbgb, electricLady, cafeWha, physicalGraffiti, washingtonSquare];

  // Helper: compare results by id, so failure messages are short and readable.
  const idsOf = (places: { id: string }[]) => places.map((place) => place.id);

  it("returns every place, as the same array, when no category is selected", () => {
    expect(filterByCategory(allPlaces, [])).toBe(allPlaces);
  });

  it("keeps only the places in the one selected category", () => {
    // Act
    const results = filterByCategory(allPlaces, ["venue"]);

    // Assert
    expect(idsOf(results)).toEqual(["cbgb", "cafe-wha"]);
  });

  it("keeps places in any of several selected categories", () => {
    expect(idsOf(filterByCategory(allPlaces, ["studio", "album_location"]))).toEqual([
      "electric-lady",
      "physical-graffiti",
    ]);
  });

  it("returns an empty list when no place has the selected category", () => {
    expect(filterByCategory(allPlaces, ["residence"])).toEqual([]);
  });

  it("returns every place, in order, when every category is selected", () => {
    // Every category selected matches everything, but it is still a real filter run,
    // so the result is a new array with the same places (toEqual, not toBe).
    expect(filterByCategory(allPlaces, PLACE_CATEGORIES)).toEqual(allPlaces);
  });

  it("treats a category listed twice the same as listed once", () => {
    expect(filterByCategory(allPlaces, ["venue", "venue"])).toEqual(
      filterByCategory(allPlaces, ["venue"]),
    );
  });

  it("keeps the original order of the places, not the order of the categories", () => {
    // Arrange: places in a different order, categories listed "backwards".
    const reorderedPlaces = [washingtonSquare, cafeWha, electricLady, cbgb];

    // Act
    const results = filterByCategory(reorderedPlaces, ["studio", "historic_spot", "venue"]);

    // Assert
    expect(idsOf(results)).toEqual(["washington-square", "cafe-wha", "electric-lady", "cbgb"]);
  });

  it("returns an empty list for an empty list of places", () => {
    expect(filterByCategory([], ["venue"])).toEqual([]);
  });

  it("does not change the places or the selected categories it is given", () => {
    // Arrange
    const selectedCategories: PlaceCategory[] = ["venue", "studio"];
    const placesBefore = structuredClone(allPlaces);
    const selectedCategoriesBefore = [...selectedCategories];

    // Act
    filterByCategory(allPlaces, selectedCategories);

    // Assert
    expect(allPlaces).toEqual(placesBefore);
    expect(selectedCategories).toEqual(selectedCategoriesBefore);
  });

  it("works on a list that was already searched", () => {
    // Arrange: "hendrix" matches Electric Lady (studio) and Café Wha? (venue).
    const searchResults = searchPlaces(allPlaces, "hendrix");

    // Act
    const results = filterByCategory(searchResults, ["venue"]);

    // Assert
    expect(idsOf(results)).toEqual(["cafe-wha"]);
  });

  it("gives the same result whether it runs before or after the search", () => {
    const searchThenFilter = filterByCategory(searchPlaces(allPlaces, "hendrix"), ["venue"]);
    const filterThenSearch = searchPlaces(filterByCategory(allPlaces, ["venue"]), "hendrix");
    expect(searchThenFilter).toEqual(filterThenSearch);
  });
});
