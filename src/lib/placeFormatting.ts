import { DECADES, type Place, type Source } from "../types/place";

// Small pure helpers that turn raw place data into short display text.
// No React and no DOM, so they are easy to unit-test later.

// "Jimi Hendrix, Led Zeppelin +3 more". Returns null when there are no artists,
// so the caller can skip the text entirely instead of rendering an empty gap.
// Blank names ("" or only spaces) are ignored, so they can't show up as stray commas.
export function formatArtists(artists: string[], maximumShown = 2): string | null {
  const namedArtists = artists.filter((artist) => artist.trim() !== "");
  if (namedArtists.length === 0) return null;
  const shownArtists = namedArtists.slice(0, maximumShown).join(", ");
  const hiddenArtistCount = namedArtists.length - maximumShown;
  return hiddenArtistCount > 0 ? `${shownArtists} +${hiddenArtistCount} more` : shownArtists;
}

// Position in a list as a two-digit label: index 0 → "01", index 9 → "10".
// Lists of 100+ simply grow to three digits ("100").
export function formatListNumber(listIndex: number): string {
  return String(listIndex + 1).padStart(2, "0");
}

// "1 place", "5 places", "0 places".
export function formatPlaceCount(placeCount: number): string {
  return `${placeCount} ${placeCount === 1 ? "place" : "places"}`;
}

// "52 West 8th Street, New York, NY 10011" → "52 West 8th Street".
export function formatStreetAddress(address: string): string | null {
  const streetAddress = address.split(",")[0].trim();
  return streetAddress === "" ? null : streetAddress;
}

// Builds a span from the place's decades, e.g. "1970s → today" for a place that is
// still open, "1970s → 2000s" for one that closed, or just "1950s" for a single decade.
export function formatDecadeSpan(place: Place): string | null {
  if (place.decades.length === 0) return null;

  // Sort by position in DECADES, so the order in the data file doesn't matter.
  const sortedDecades = [...place.decades].sort(
    (firstDecade, secondDecade) => DECADES.indexOf(firstDecade) - DECADES.indexOf(secondDecade),
  );
  const earliestDecade = sortedDecades[0];
  const latestDecade = sortedDecades[sortedDecades.length - 1];
  const mostRecentDecade = DECADES[DECADES.length - 1];

  if (place.status === "open" && latestDecade === mostRecentDecade) {
    return `${earliestDecade} → today`;
  }
  if (earliestDecade === latestDecade) return earliestDecade;
  return `${earliestDecade} → ${latestDecade}`;
}

// Short name for a source link: the website's domain ("npr.org"). Our labels are full
// article titles, far too long for the single small line in the card. The full label
// is still shown as a tooltip. Falls back to the label if the URL is malformed, or has
// no domain (e.g. "mailto:..."), which would otherwise give a link with no visible text.
export function formatSourceName(source: Source): string {
  try {
    const domain = new URL(source.url).hostname.replace(/^www\./, "");
    return domain === "" ? source.label : domain;
  } catch {
    return source.label;
  }
}

// A place's story as separate paragraphs, split at line breaks (stories are written as
// paragraphs joined by blank lines). Blank lines and stray spaces are dropped, so an
// empty story gives [] and the caller can render nothing at all.
export function splitStoryIntoParagraphs(story: string): string[] {
  return story
    .split("\n")
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== "");
}
