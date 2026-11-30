import type { Place, PlaceCategory } from "../types/place";

// Returns the places whose category is one of the selected categories
// ("venue OR studio"). Keeps the original order and never changes the input array.
// No selected categories means "no filter": returns the input array itself (not a copy),
// like searchPlaces does for an empty query, so code that compares arrays by identity
// (like React effects) sees "nothing changed".
// selectedCategories is `readonly` so you can also pass a read-only list such as
// PLACE_CATEGORIES; the function promises not to change it either way.
export function filterByCategory(
  places: Place[],
  selectedCategories: readonly PlaceCategory[],
): Place[] {
  if (selectedCategories.length === 0) return places;

  // A Set answers "is this category selected?" in one step, and ignores duplicates.
  const selectedCategorySet = new Set(selectedCategories);

  // filter() builds a new array and keeps the original order.
  return places.filter((place) => selectedCategorySet.has(place.category));
}
