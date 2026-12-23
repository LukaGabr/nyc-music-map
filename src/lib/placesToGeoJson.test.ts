import { describe, expect, it } from "vitest";
import { createTestPlace } from "../test/createTestPlace";
import { placesToGeoJson } from "./placesToGeoJson";

describe("placesToGeoJson", () => {
  it("returns an empty FeatureCollection for an empty list", () => {
    // Act
    const featureCollection = placesToGeoJson([]);

    // Assert
    expect(featureCollection).toEqual({ type: "FeatureCollection", features: [] });
  });

  it("creates one Point feature per place, in the same order", () => {
    // Arrange
    const places = [
      createTestPlace({ id: "first" }),
      createTestPlace({ id: "second" }),
      createTestPlace({ id: "third" }),
    ];

    // Act
    const featureCollection = placesToGeoJson(places);

    // Assert
    expect(featureCollection.features).toHaveLength(3);
    expect(featureCollection.features.map((feature) => feature.properties.id)).toEqual([
      "first",
      "second",
      "third",
    ]);
    for (const feature of featureCollection.features) {
      expect(feature.type).toBe("Feature");
      expect(feature.geometry.type).toBe("Point");
    }
  });

  // Regression test for the classic latitude/longitude flip. GeoJSON (and MapLibre)
  // expect [longitude, latitude]; flipping them puts NYC pins in Antarctica.
  it("puts longitude first and latitude second in the coordinates", () => {
    // Arrange
    const place = createTestPlace({ latitude: 40.7, longitude: -73.9 });

    // Act
    const [feature] = placesToGeoJson([place]).features;

    // Assert
    expect(feature.geometry.coordinates).toEqual([-73.9, 40.7]);
  });

  it("gives each feature an id, a category and whether it is selected, and nothing else", () => {
    // Arrange
    const place = createTestPlace({ id: "electric-lady", category: "studio" });

    // Act
    const [feature] = placesToGeoJson([place]).features;

    // Assert: only what the map needs; the full place is looked up by id when clicked.
    expect(feature.properties).toEqual({
      id: "electric-lady",
      category: "studio",
      isSelected: false,
    });
  });

  it("marks only the selected place as selected", () => {
    // Arrange
    const places = [createTestPlace({ id: "first" }), createTestPlace({ id: "second" })];

    // Act
    const featureCollection = placesToGeoJson(places, "second");

    // Assert
    expect(featureCollection.features.map((feature) => feature.properties.isSelected)).toEqual([
      false,
      true,
    ]);
  });

  it("does not change the places it is given", () => {
    // Arrange
    const place = createTestPlace();
    const placeBefore = structuredClone(place);

    // Act
    placesToGeoJson([place]);

    // Assert
    expect(place).toEqual(placeBefore);
  });
});
