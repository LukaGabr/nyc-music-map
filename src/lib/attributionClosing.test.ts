import { describe, expect, it } from "vitest";
import { closeCompactAttribution, type AttributionElement } from "./attributionClosing";

// A stand-in for the attribution's <details> element: just its classes and attributes.
function buildFakeAttributionElement(classNames: string[], attributeNames: string[]) {
  const classes = new Set(classNames);
  const attributes = new Set(attributeNames);
  const element: AttributionElement = {
    classList: {
      contains: (className) => classes.has(className),
      remove: (...classNamesToRemove) => {
        for (const className of classNamesToRemove) classes.delete(className);
      },
    },
    removeAttribute: (name) => {
      attributes.delete(name);
    },
  };
  return { element, classes, attributes };
}

describe("closeCompactAttribution", () => {
  it("closes compact credits that are showing", () => {
    const { element, classes, attributes } = buildFakeAttributionElement(
      ["maplibregl-ctrl-attrib", "maplibregl-compact", "maplibregl-compact-show"],
      ["open"],
    );
    expect(closeCompactAttribution(element)).toBe(true);
    expect([...classes]).toEqual(["maplibregl-ctrl-attrib", "maplibregl-compact"]);
    expect([...attributes]).toEqual([]);
  });

  it("leaves a non-compact map's full credits line alone", () => {
    const { element, classes, attributes } = buildFakeAttributionElement(
      ["maplibregl-ctrl-attrib"],
      ["open"],
    );
    expect(closeCompactAttribution(element)).toBe(false);
    expect([...classes]).toEqual(["maplibregl-ctrl-attrib"]);
    expect([...attributes]).toEqual(["open"]);
  });

  it("leaves credits that are already closed alone", () => {
    const { element, classes, attributes } = buildFakeAttributionElement(
      ["maplibregl-ctrl-attrib", "maplibregl-compact"],
      [],
    );
    expect(closeCompactAttribution(element)).toBe(false);
    expect([...classes]).toEqual(["maplibregl-ctrl-attrib", "maplibregl-compact"]);
    expect([...attributes]).toEqual([]);
  });
});
