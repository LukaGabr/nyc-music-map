import { describe, expect, it } from "vitest";
import { CATEGORY_COLORS } from "./theme";

// TypeScript already makes sure every category has a color (Record<PlaceCategory, string>),
// but it can't notice two categories sharing the same one.
describe("CATEGORY_COLORS", () => {
  it("gives every category its own pin color", () => {
    const allColors = Object.values(CATEGORY_COLORS).map((color) => color.toUpperCase());
    expect(new Set(allColors).size).toBe(allColors.length);
  });
});
