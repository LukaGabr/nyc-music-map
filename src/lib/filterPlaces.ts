import type { Decade, Genre, Neighborhood, Place, PlaceCategory } from "../types/place";
import { filterByCategory } from "./filterByCategory";
import { filterByDecadeRange } from "./filterByDecadeRange";
import { filterByValues } from "./filterByValues";
import { searchPlaces } from "./searchPlaces";

// Every filter the sidebar offers, in one object. Passing one object instead of five
// separate arguments means each value is named where it's passed, so two of them can't
// be swapped by accident, and adding a filter later doesn't change every call.
export interface PlaceFilters {
  searchQuery: string;
  selectedCategories: readonly PlaceCategory[];
  selectedGenres: readonly Genre[];
  selectedNeighborhoods: readonly Neighborhood[];
  // Both included, like filterByDecadeRange. The full span of DECADES means "no filter".
  startDecade: Decade;
  endDecade: Decade;
}

// How the genre filter reads a place's genres. Defined once at module level, so it's the
// same function every time instead of a new one on each filterPlaces call.
export const getPlaceGenres = (place: Place) => place.genres;

// How the neighborhood filter reads a place's neighborhoods (one, or two for a place
// on a border street). Module level for the same reason as getPlaceGenres.
export const getPlaceNeighborhoods = (place: Place) => place.neighborhoods;

// Applies every filter in one go: search, then category, then genre, then neighborhood,
// then decade range.
// A place must pass all of them (AND across filters). Each step returns its input
// unchanged when its filter is off, so with nothing set you get the same array back.
// Takes the places as a parameter (instead of importing the real data) so tests can
// pass small fake places.
export function filterPlaces(places: Place[], filters: PlaceFilters): Place[] {
  const searchedPlaces = searchPlaces(places, filters.searchQuery);
  const categoryFilteredPlaces = filterByCategory(searchedPlaces, filters.selectedCategories);
  const genreFilteredPlaces = filterByValues(
    categoryFilteredPlaces,
    filters.selectedGenres,
    getPlaceGenres,
  );
  // A place matches if ANY of its neighborhoods is selected, so CBGB (East Village and
  // Greenwich Village) shows up when either is picked.
  const neighborhoodFilteredPlaces = filterByValues(
    genreFilteredPlaces,
    filters.selectedNeighborhoods,
    getPlaceNeighborhoods,
  );
  return filterByDecadeRange(neighborhoodFilteredPlaces, filters.startDecade, filters.endDecade);
}
