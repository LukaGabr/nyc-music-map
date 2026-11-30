import type { Place } from "../types/place";

// The selected place, but only if it is in the given list (e.g. the search results).
// Returns undefined when nothing is selected or the selected place isn't in the list,
// so a place hidden by the search is never treated as selected.
export function findSelectedPlace(
  places: Place[],
  selectedPlaceId: string | null,
): Place | undefined {
  if (selectedPlaceId === null) return undefined;
  return places.find((place) => place.id === selectedPlaceId);
}
