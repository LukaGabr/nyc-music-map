import { describe, expect, it } from "vitest";
import type { Neighborhood } from "../types/place";
import { buildSelectedNeighborhoodsFilter } from "./neighborhoodOutlineFilter";

describe("buildSelectedNeighborhoodsFilter", () => {
  it("matches no shape when nothing is selected", () => {
    expect(buildSelectedNeighborhoodsFilter([])).toEqual(["in", ["get", "name"], ["literal", []]]);
  });

  it("matches the one selected neighborhood", () => {
    expect(buildSelectedNeighborhoodsFilter(["East Village"])).toEqual([
      "in",
      ["get", "name"],
      ["literal", ["East Village"]],
    ]);
  });

  it("matches every selected neighborhood, in the given order", () => {
    expect(buildSelectedNeighborhoodsFilter(["West Village", "Greenwich Village"])).toEqual([
      "in",
      ["get", "name"],
      ["literal", ["West Village", "Greenwich Village"]],
    ]);
  });

  it("copies the selection, so later changes to the input don't change the filter", () => {
    // Arrange
    const selectedNeighborhoods: Neighborhood[] = ["East Village"];

    // Act
    const filter = buildSelectedNeighborhoodsFilter(selectedNeighborhoods);
    selectedNeighborhoods.push("Lower East Side");

    // Assert
    expect(filter[2][1]).toEqual(["East Village"]);
  });
});
