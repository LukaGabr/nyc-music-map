import type { Place } from "../types/place";

// One filter for any field, whether a place has one value (category, borough) or
// several (genres, decades). The caller says how to read the values from a place:
//   filterByValues(places, ["jazz", "punk"], (place) => place.genres)
//   filterByValues(places, ["1970s"], (place) => place.decades)
//   filterByValues(places, ["venue"], (place) => [place.category])
//
// Keeps a place if ANY of its values is selected ("jazz OR punk"). Keeps the original
// order and never changes the input. A place with no values is dropped while the filter
// is on, since none of its values can be selected.
// No selected values means "no filter": returns the input array itself (not a copy),
// like searchPlaces and filterByCategory, so code that compares arrays by identity
// (like React effects) sees "nothing changed".
//
// <Value> is a "type parameter": a placeholder filled in per call (Genre, Decade, ...).
// NoInfer<Value> tells TypeScript to work out Value from getPlaceValues only, not from
// selectedValues. Otherwise a typo like ["punkk"] would make it settle on plain
// `string` and accept the typo; this way it's a build error.
export function filterByValues<Value>(
  places: Place[],
  selectedValues: readonly NoInfer<Value>[],
  getPlaceValues: (place: Place) => readonly Value[],
): Place[] {
  if (selectedValues.length === 0) return places;

  // A Set answers "is this value selected?" in one step, and ignores duplicates.
  const selectedValueSet = new Set<Value>(selectedValues);

  // filter() builds a new array and keeps the original order; some() stops at the
  // first selected value it finds, and is false for an empty list.
  return places.filter((place) =>
    getPlaceValues(place).some((placeValue) => selectedValueSet.has(placeValue)),
  );
}
