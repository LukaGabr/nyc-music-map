import type { StyleSpecification } from "maplibre-gl";
import { describe, expect, it } from "vitest";
import { withSourceAttribution } from "./mapAttribution";

const SHORT_CREDITS = '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>';

function buildStyle(): StyleSpecification {
  return {
    version: 8,
    name: "Test style",
    sources: {
      openmaptiles: { type: "vector", url: "https://example.com/planet" },
      shading: {
        type: "raster",
        tiles: ["https://example.com/{z}/{x}/{y}.png"],
        attribution: "Shading credits",
      },
    },
    layers: [{ id: "background", type: "background" }],
  };
}

describe("withSourceAttribution", () => {
  it("sets the credits on the named source", () => {
    const style = withSourceAttribution(buildStyle(), "openmaptiles", SHORT_CREDITS);
    expect(style.sources.openmaptiles).toEqual({
      type: "vector",
      url: "https://example.com/planet",
      attribution: SHORT_CREDITS,
    });
  });

  it("replaces credits the source already had", () => {
    const style = withSourceAttribution(buildStyle(), "shading", SHORT_CREDITS);
    expect(style.sources.shading).toMatchObject({ attribution: SHORT_CREDITS });
  });

  it("leaves the other sources and style fields alone, and doesn't change its input", () => {
    const originalStyle = buildStyle();
    const style = withSourceAttribution(originalStyle, "openmaptiles", SHORT_CREDITS);
    expect(style.sources.shading).toEqual(buildStyle().sources.shading);
    expect(style.name).toBe("Test style");
    expect(style.layers).toEqual(buildStyle().layers);
    expect(originalStyle).toEqual(buildStyle());
  });

  it("returns the same style when the source doesn't exist", () => {
    const originalStyle = buildStyle();
    expect(withSourceAttribution(originalStyle, "missing", SHORT_CREDITS)).toBe(originalStyle);
  });

  it("returns the same style for an image source, which has no credits field", () => {
    const originalStyle: StyleSpecification = {
      ...buildStyle(),
      sources: {
        photo: {
          type: "image",
          url: "https://example.com/photo.png",
          coordinates: [
            [0, 1],
            [1, 1],
            [1, 0],
            [0, 0],
          ],
        },
      },
    };
    expect(withSourceAttribution(originalStyle, "photo", SHORT_CREDITS)).toBe(originalStyle);
  });
});
