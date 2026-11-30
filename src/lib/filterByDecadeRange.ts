import { DECADES, type Decade, type Place } from "../types/place";

// Returns the places that have at least one decade between startDecade and endDecade,
// including both ends ("1960s–1980s" keeps a place from the 1960s and one from the 1980s).
//
// Decades are compared by their position in DECADES (oldest first), not as text, so the
// order always follows the list itself. (Comparing the strings would happen to work for
// "1920s"–"2020s", but only by luck of how they're spelled.)
//
// If startDecade comes after endDecade, they're swapped: "1990s–1970s" means "1970s–1990s".
// A range covering every decade (first to last) means "no filter": returns the input array
// itself (not a copy), like the other filters do when nothing is selected.
// Keeps the original order and never changes the input.
export function filterByDecadeRange(
  places: Place[],
  startDecade: Decade,
  endDecade: Decade,
): Place[] {
  const startPosition = DECADES.indexOf(startDecade);
  const endPosition = DECADES.indexOf(endDecade);
  const earliestPosition = Math.min(startPosition, endPosition);
  const latestPosition = Math.max(startPosition, endPosition);

  const coversEveryDecade = earliestPosition === 0 && latestPosition === DECADES.length - 1;
  if (coversEveryDecade) return places;

  // filter() builds a new array and keeps the original order; some() is true as soon as
  // one of the place's decades falls inside the range.
  return places.filter((place) =>
    place.decades.some((decade) => {
      const decadePosition = DECADES.indexOf(decade);
      return decadePosition >= earliestPosition && decadePosition <= latestPosition;
    }),
  );
}
