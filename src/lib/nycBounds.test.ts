import { describe, expect, it } from "vitest";
import { NYC_BOUNDS, toPaddedMapBounds, type GeographicBounds } from "./nycBounds";

// [longitude, latitude], like MapLibre and GeoJSON.
const TIMES_SQUARE: [number, number] = [-73.9855, 40.758];
// The city's own extreme points (from NYC Open Data's 2020 NTA shapes).
const CITY_EXTREME_POINTS: Record<string, [number, number]> = {
  "west tip (Tottenville, Staten Island)": [-74.25559, 40.50771],
  "south tip (Tottenville, Staten Island)": [-74.24676, 40.49613],
  "east edge (Glen Oaks, Queens)": [-73.70001, 40.73932],
  "north edge (Riverdale, Bronx)": [-73.91033, 40.91553],
};
// Just past the city line, outside the box.
const YONKERS: [number, number] = [-73.8988, 40.9312];

function isInsideNycBounds([longitude, latitude]: [number, number]): boolean {
  return (
    longitude >= NYC_BOUNDS.westLongitude &&
    longitude <= NYC_BOUNDS.eastLongitude &&
    latitude >= NYC_BOUNDS.southLatitude &&
    latitude <= NYC_BOUNDS.northLatitude
  );
}

describe("NYC_BOUNDS", () => {
  it("has its west edge west of its east edge, and its south edge south of its north edge", () => {
    expect(NYC_BOUNDS.westLongitude).toBeLessThan(NYC_BOUNDS.eastLongitude);
    expect(NYC_BOUNDS.southLatitude).toBeLessThan(NYC_BOUNDS.northLatitude);
  });

  it("contains Times Square", () => {
    expect(isInsideNycBounds(TIMES_SQUARE)).toBe(true);
  });

  it.each(Object.entries(CITY_EXTREME_POINTS))("contains the city's %s", (_, point) => {
    expect(isInsideNycBounds(point)).toBe(true);
  });

  it("leaves out Yonkers, just north of the city", () => {
    expect(isInsideNycBounds(YONKERS)).toBe(false);
  });
});

describe("toPaddedMapBounds", () => {
  // A small box around latitude 60°, where a degree of longitude is exactly half a
  // degree of latitude (cos 60° = 0.5), so expected values are easy.
  const boxAt60Degrees: GeographicBounds = {
    westLongitude: 10,
    southLatitude: 59.9,
    eastLongitude: 11,
    northLatitude: 60.1,
  };
  const oneDegreeOfLatitudeInKilometers = 111.32;

  it("puts the south-west corner first and the north-east corner second", () => {
    const [[westLongitude, southLatitude], [eastLongitude, northLatitude]] = toPaddedMapBounds(
      NYC_BOUNDS,
      20,
    );
    expect(westLongitude).toBeLessThan(eastLongitude);
    expect(southLatitude).toBeLessThan(northLatitude);
  });

  it("gives the exact edges with no padding", () => {
    expect(toPaddedMapBounds(NYC_BOUNDS, 0)).toEqual([
      [NYC_BOUNDS.westLongitude, NYC_BOUNDS.southLatitude],
      [NYC_BOUNDS.eastLongitude, NYC_BOUNDS.northLatitude],
    ]);
  });

  it("adds the same distance on every side", () => {
    // Act: one degree of latitude's worth of km.
    const [[westLongitude, southLatitude], [eastLongitude, northLatitude]] = toPaddedMapBounds(
      boxAt60Degrees,
      oneDegreeOfLatitudeInKilometers,
    );

    // Assert: 1° of latitude north and south; 2° of longitude east and west (at 60°).
    expect(southLatitude).toBeCloseTo(58.9);
    expect(northLatitude).toBeCloseTo(61.1);
    expect(westLongitude).toBeCloseTo(8);
    expect(eastLongitude).toBeCloseTo(13);
  });

  it("leaves NYC_BOUNDS unchanged", () => {
    const nycBoundsBefore = structuredClone(NYC_BOUNDS);
    toPaddedMapBounds(NYC_BOUNDS, 20);
    expect(NYC_BOUNDS).toEqual(nycBoundsBefore);
  });
});
