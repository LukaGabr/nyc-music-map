import type { Decade, Genre, Place, PlaceCategory } from "../types/place";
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
  // Both included, like filterByDecadeRange. The full span of DECADES means "no filter".
  startDecade: Decade;
  endDecade: Decade;
}

// How the genre filter reads a place's genres. Defined once at module level, so it's the
// same function every time (App's useMemo chain uses it too, and never needs it as a
// dependency).
export const getPlaceGenres = (place: Place) => place.genres;

// Applies every filter in one go: search, then category, then genre, then decade range.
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
  return filterByDecadeRange(genreFilteredPlaces, filters.startDecade, filters.endDecade);
}
