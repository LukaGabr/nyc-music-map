// Each fixed list below is defined once as a runtime array ("as const" keeps the exact strings),
// and its type is derived from that array. This way filter UIs can loop over the array,
// and the type can never drift out of sync with it.

// The kinds of place a pin on the map can represent.
export const PLACE_CATEGORIES = [
  "album_location",
  "venue",
  "historic_spot",
  "studio",
  "residence",
] as const;
export type PlaceCategory = (typeof PLACE_CATEGORIES)[number];

// Whether a place still exists and is operating today.
export const PLACE_STATUSES = ["open", "closed", "demolished"] as const;
export type PlaceStatus = (typeof PLACE_STATUSES)[number];

// The five boroughs of New York City.
export const BOROUGHS = ["Manhattan", "Brooklyn", "Queens", "The Bronx", "Staten Island"] as const;
export type Borough = (typeof BOROUGHS)[number];

// Decades a place can be associated with.
export const DECADES = [
  "1920s",
  "1930s",
  "1940s",
  "1950s",
  "1960s",
  "1970s",
  "1980s",
  "1990s",
  "2000s",
  "2010s",
  "2020s",
] as const;
export type Decade = (typeof DECADES)[number];

// Music genres a place can be associated with. Extend this list as new places need it.
export const GENRES = [
  "jazz",
  "blues",
  "folk",
  "rock",
  "punk",
  "new wave",
  "no wave",
  "hip-hop",
  "r&b",
  "soul",
  "funk",
  "gospel",
  "doo-wop",
  "disco",
  "salsa",
  "latin",
  "reggae",
  "pop",
  "electronic",
  "house",
  "indie",
  "metal",
  "classical",
  "broadway",
] as const;
export type Genre = (typeof GENRES)[number];

// Human-readable labels shown in the UI. Typed as Record<Type, string>,
// so TypeScript reports an error if any value is missing a label.

export const CATEGORY_LABELS: Record<PlaceCategory, string> = {
  album_location: "Album location",
  venue: "Venue",
  historic_spot: "Historic spot",
  studio: "Studio",
  residence: "Residence",
};

export const STATUS_LABELS: Record<PlaceStatus, string> = {
  open: "Open",
  closed: "Closed",
  demolished: "Demolished",
};

export const GENRE_LABELS: Record<Genre, string> = {
  jazz: "Jazz",
  blues: "Blues",
  folk: "Folk",
  rock: "Rock",
  punk: "Punk",
  "new wave": "New wave",
  "no wave": "No wave",
  "hip-hop": "Hip-hop",
  "r&b": "R&B",
  soul: "Soul",
  funk: "Funk",
  gospel: "Gospel",
  "doo-wop": "Doo-wop",
  disco: "Disco",
  salsa: "Salsa",
  latin: "Latin",
  reggae: "Reggae",
  pop: "Pop",
  electronic: "Electronic",
  house: "House",
  indie: "Indie",
  metal: "Metal",
  classical: "Classical",
  broadway: "Broadway",
};

// A reference that backs up facts in a place entry.
export interface Source {
  // Human-readable name of the source (e.g. "The New York Times, 2006").
  label: string;
  // Link to the source.
  url: string;
}

export interface Place {
  // Unique, stable identifier for this place (e.g. "cbgb").
  id: string;
  // Display name of the place (e.g. "CBGB").
  name: string;
  // Street address as a human-readable string.
  address: string;
  // Latitude in decimal degrees (north is positive).
  latitude: number;
  // Longitude in decimal degrees (west is negative in NYC).
  longitude: number;
  // Which kind of place this is; used for filtering and pin styling.
  category: PlaceCategory;
  // Musicians or bands connected to this place.
  artists: string[];
  // Albums, songs or other works connected to this place.
  works: string[];
  // Music genres associated with this place.
  genres: Genre[];
  // Decades when this place mattered musically.
  decades: Decade[];
  // Neighborhood the place is in (e.g. "East Village").
  neighborhood: string;
  // Borough the place is in.
  borough: Borough;
  // One- or two-sentence summary shown in previews and popups.
  shortDescription: string;
  // Longer narrative about the place's music history.
  story: string;
  // References backing up the facts in this entry.
  sources: Source[];
  // Whether the place is open, closed, or demolished today.
  status: PlaceStatus;
  // Whether the public can visit inside (e.g. a working studio is open but not public).
  publicAccess?: boolean;
  // Optional link to listen to a related work (e.g. Spotify or YouTube).
  musicLink?: string;
  // Whether the facts in this entry have been checked against the sources.
  verified: boolean;
}
