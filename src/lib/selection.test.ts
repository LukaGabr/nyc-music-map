import { describe, expect, it } from "vitest";
import { createTestPlace } from "../test/createTestPlace";
import { findSelectedPlace } from "./selection";

describe("findSelectedPlace", () => {
  const cbgb = createTestPlace({ id: "cbgb" });
  const cafeWha = createTestPlace({ id: "cafe-wha" });
  const places = [cbgb, cafeWha];

  it("returns the selected place when it is in the list", () => {
    expect(findSelectedPlace(places, "cafe-wha")).toBe(cafeWha);
  });

  it("returns undefined when nothing is selected", () => {
    expect(findSelectedPlace(places, null)).toBeUndefined();
  });

  it("returns undefined when the selected place is not in the list", () => {
    expect(findSelectedPlace(places, "electric-lady")).toBeUndefined();
  });

  it("returns undefined for an empty list", () => {
    expect(findSelectedPlace([], "cbgb")).toBeUndefined();
  });
});
