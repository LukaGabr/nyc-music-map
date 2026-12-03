import { describe, expect, it } from "vitest";
import { NYC_BOUNDS } from "./nycBounds";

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
