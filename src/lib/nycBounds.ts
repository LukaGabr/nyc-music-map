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

// One degree of latitude is about this many km everywhere; one degree of longitude is
// this times cos(latitude), so it shrinks away from the equator (about 84 km in NYC).
const KILOMETERS_PER_DEGREE_OF_LATITUDE = 111.32;

// MapLibre's LngLatBoundsLike: [[west, south], [east, north]], longitude first.
export type MapBoundsCorners = [[number, number], [number, number]];

// The bounds as MapLibre wants them, widened by paddingInKilometers on every side.
// Kilometers rather than degrees, so the padding is the same distance on all four
// sides. Longitude is converted at the box's middle latitude (within 2% at its edges).
// Returns a new array; the bounds passed in are left unchanged.
export function toPaddedMapBounds(
  bounds: GeographicBounds,
  paddingInKilometers: number,
): MapBoundsCorners {
  const middleLatitudeInRadians =
    (((bounds.southLatitude + bounds.northLatitude) / 2) * Math.PI) / 180;
  const latitudePaddingInDegrees = paddingInKilometers / KILOMETERS_PER_DEGREE_OF_LATITUDE;
  const longitudePaddingInDegrees =
    paddingInKilometers / (KILOMETERS_PER_DEGREE_OF_LATITUDE * Math.cos(middleLatitudeInRadians));
  return [
    [
      bounds.westLongitude - longitudePaddingInDegrees,
      bounds.southLatitude - latitudePaddingInDegrees,
    ],
    [
      bounds.eastLongitude + longitudePaddingInDegrees,
      bounds.northLatitude + latitudePaddingInDegrees,
    ],
  ];
}
