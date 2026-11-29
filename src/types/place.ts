// The kind of place a pin on the map represents.
export type PlaceCategory = "album_location" | "venue" | "historic_spot" | "studio" | "residence";

// The five boroughs of New York City.
export type Borough = "Manhattan" | "Brooklyn" | "Queens" | "The Bronx" | "Staten Island";

// Decades a place can be associated with.
export type Decade =
  "1940s" | "1950s" | "1960s" | "1970s" | "1980s" | "1990s" | "2000s" | "2010s" | "2020s";

// Music genres a place can be associated with. Extend this list as new places need it.
export type Genre =
  | "jazz"
  | "blues"
  | "folk"
  | "rock"
  | "punk"
  | "new wave"
  | "hip-hop"
  | "r&b"
  | "soul"
  | "disco"
  | "salsa"
  | "latin"
  | "pop"
  | "electronic"
  | "indie"
  | "metal";

// Whether the place still exists and is operating today.
export type PlaceStatus = "open" | "closed" | "demolished";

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
  // Optional link to listen to a related work (e.g. Spotify or YouTube).
  musicLink?: string;
  // Whether the facts in this entry have been checked against the sources.
  verified: boolean;
}
