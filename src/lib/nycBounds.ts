// A box on the map, given by its four edges in degrees.
export interface GeographicBounds {
  westLongitude: number;
  southLatitude: number;
  eastLongitude: number;
  northLatitude: number;
}

// A box around all five boroughs: Staten Island's Tottenville (west and south), Glen Oaks
// in Queens (east) and Riverdale in the Bronx (north). The real edges, measured from NYC
// Open Data's 2020 NTA shapes, rounded outward to 2 decimals (a 0.4–0.8 km margin).
// It's a rectangle, so it also takes in bits of New Jersey and Nassau County; it catches
// typos and swapped coordinates, not every place just across the city line.
//
// MapLibre takes bounds as [[west, south], [east, north]] (LngLatBoundsLike: longitude
// first, south-west corner first). Kept as named edges here so they can't be mixed up.
export const NYC_BOUNDS: GeographicBounds = {
  westLongitude: -74.26,
  southLatitude: 40.49,
  eastLongitude: -73.69,
  northLatitude: 40.92,
};
