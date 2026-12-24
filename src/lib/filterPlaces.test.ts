import { describe, expect, it } from "vitest";
import { createTestPlace } from "../test/createTestPlace";
import { DECADES } from "../types/place";
import { filterPlaces, type PlaceFilters } from "./filterPlaces";

describe("filterPlaces", () => {
  const cbgb = createTestPlace({
    id: "cbgb",
    name: "CBGB",
    category: "venue",
    artists: ["Ramones"],
    genres: ["punk", "rock"],
    decades: ["1970s", "1980s"],
    // Made up, to test a place in two neighborhoods: the real CBGB is only in East Village.
    neighborhoods: ["East Village", "Greenwich Village"],
  });
  const electricLady = createTestPlace({
    id: "electric-lady",
    name: "Electric Lady Studios",
    category: "studio",
    artists: ["Jimi Hendrix"],
    genres: ["rock", "soul"],
    decades: ["1970s", "2020s"],
    neighborhoods: ["Greenwich Village"],
  });
  const cafeWha = createTestPlace({
    id: "cafe-wha",
    name: "Café Wha?",
    category: "venue",
    artists: ["Bob Dylan", "Jimi Hendrix"],
    genres: ["folk", "rock"],
    decades: ["1950s", "1960s"],
    neighborhoods: ["Greenwich Village"],
  });
  const villageVanguard = createTestPlace({
    id: "village-vanguard",
    name: "Village Vanguard",
    category: "venue",
    artists: ["Sonny Rollins"],
    genres: ["jazz"],
    decades: ["1950s", "1960s"],
    neighborhoods: ["West Village"],
  });
  const allPlaces = [cbgb, electricLady, cafeWha, villageVanguard];

  // Every filter switched off: empty search, nothing ticked, the full decade span.
  // Each test overrides only the filters it cares about.
  const noFilters: PlaceFilters = {
    searchQuery: "",
    selectedCategories: [],
    selectedGenres: [],
    selectedNeighborhoods: [],
    startDecade: DECADES[0],
    endDecade: DECADES[DECADES.length - 1],
  };

  // Helper: compare results by id, so failure messages are short and readable.
  const idsOf = (places: { id: string }[]) => places.map((place) => place.id);

  it("returns every place, as the same array, when no filter is set", () => {
    expect(filterPlaces(allPlaces, noFilters)).toBe(allPlaces);
  });

  it("filters by the search text on its own", () => {
    // Act
    const results = filterPlaces(allPlaces, { ...noFilters, searchQuery: "hendrix" });

    // Assert
    expect(idsOf(results)).toEqual(["electric-lady", "cafe-wha"]);
  });

  it("filters by category on its own", () => {
    expect(
      idsOf(filterPlaces(allPlaces, { ...noFilters, selectedCategories: ["studio"] })),
    ).toEqual(["electric-lady"]);
  });

  it("filters by genre on its own", () => {
    expect(idsOf(filterPlaces(allPlaces, { ...noFilters, selectedGenres: ["jazz"] }))).toEqual([
      "village-vanguard",
    ]);
  });

  it("keeps every place when no neighborhood is selected", () => {
    expect(filterPlaces(allPlaces, { ...noFilters, selectedNeighborhoods: [] })).toBe(allPlaces);
  });

  it("filters by one neighborhood on its own", () => {
    expect(
      idsOf(filterPlaces(allPlaces, { ...noFilters, selectedNeighborhoods: ["West Village"] })),
    ).toEqual(["village-vanguard"]);
  });

  it("matches a place in two neighborhoods when either one is selected", () => {
    expect(
      idsOf(filterPlaces(allPlaces, { ...noFilters, selectedNeighborhoods: ["East Village"] })),
    ).toEqual(["cbgb"]);
    expect(
      idsOf(
        filterPlaces(allPlaces, { ...noFilters, selectedNeighborhoods: ["Greenwich Village"] }),
      ),
    ).toEqual(["cbgb", "electric-lady", "cafe-wha"]);
  });

  it("narrows the results together with a genre filter", () => {
    // Arrange: Greenwich Village alone → CBGB, Electric Lady, Café Wha?; together with
    // punk → only CBGB, which matches through its second neighborhood.
    const neighborhoodAndGenre: PlaceFilters = {
      ...noFilters,
      selectedNeighborhoods: ["Greenwich Village"],
      selectedGenres: ["punk"],
    };

    // Act
    const results = filterPlaces(allPlaces, neighborhoodAndGenre);

    // Assert
    expect(idsOf(results)).toEqual(["cbgb"]);
  });

  it("filters by decade range on its own", () => {
    expect(
      idsOf(filterPlaces(allPlaces, { ...noFilters, startDecade: "1950s", endDecade: "1960s" })),
    ).toEqual(["cafe-wha", "village-vanguard"]);
  });

  it("keeps only places that pass every filter that is set (AND across filters)", () => {
    // Arrange: each filter on its own would keep more places:
    // "hendrix" → Electric Lady, Café Wha?; venue → CBGB, Café Wha?, Village Vanguard;
    // rock → CBGB, Electric Lady, Café Wha?; Greenwich Village → CBGB, Electric Lady,
    // Café Wha?; 1950s–1960s → Café Wha?, Village Vanguard.
    const allFiltersSet: PlaceFilters = {
      searchQuery: "hendrix",
      selectedCategories: ["venue"],
      selectedGenres: ["rock"],
      selectedNeighborhoods: ["Greenwich Village"],
      startDecade: "1950s",
      endDecade: "1960s",
    };

    // Act
    const results = filterPlaces(allPlaces, allFiltersSet);

    // Assert: only Café Wha? passes all five.
    expect(idsOf(results)).toEqual(["cafe-wha"]);
  });

  it("returns an empty list when the filters together match nothing", () => {
    // Studios exist and jazz places exist, but no place is both.
    expect(
      filterPlaces(allPlaces, {
        ...noFilters,
        selectedCategories: ["studio"],
        selectedGenres: ["jazz"],
      }),
    ).toEqual([]);
  });

  it("does not change the places or the filters it is given", () => {
    // Arrange
    const filters: PlaceFilters = {
      searchQuery: "rock",
      selectedCategories: ["venue", "studio"],
      selectedGenres: ["rock"],
      selectedNeighborhoods: ["East Village"],
      startDecade: "1970s",
      endDecade: "1990s",
    };
    const placesBefore = structuredClone(allPlaces);
    const filtersBefore = structuredClone(filters);

    // Act
    filterPlaces(allPlaces, filters);

    // Assert
    expect(allPlaces).toEqual(placesBefore);
    expect(filters).toEqual(filtersBefore);
  });
});
