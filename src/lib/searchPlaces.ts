import type { Place } from "../types/place";

// Turns text into a simple "search form" so that differences people don't care about
// when searching disappear. Applied to both the query and the data:
//   1. normalize("NFD") splits accented letters into a plain letter plus a separate
//      accent mark: "é" becomes "e" + "´".
//   2. Remove those accent marks (\p{M} = any combining mark): "Café" → "Cafe".
//   3. Lowercase: "Cafe" → "cafe".
//   4. Collapse runs of spaces, tabs or newlines into one space: "cafe   wha" → "cafe wha".
//   5. Trim spaces from both ends.
export function normalizeSearchText(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}

// Returns the places whose name, any artist, or any work contains the query,
// ignoring case, accents and extra spaces. Partial words match ("hend" finds "Hendrix").
// Keeps the original order and never changes the input array.
// An empty or whitespace-only query returns the input array itself (not a copy), so
// code that compares arrays by identity (like React effects) sees "nothing changed".
export function searchPlaces(places: Place[], query: string): Place[] {
  const normalizedQuery = normalizeSearchText(query);
  if (normalizedQuery === "") return places;

  // filter() builds a new array and keeps the original order.
  return places.filter((place) => {
    const searchableTexts = [place.name, ...place.artists, ...place.works];
    return searchableTexts.some((searchableText) =>
      normalizeSearchText(searchableText).includes(normalizedQuery),
    );
  });
}
