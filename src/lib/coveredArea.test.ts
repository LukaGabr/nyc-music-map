import { describe, expect, it } from "vitest";
import { measureCoveredArea, offsetToVisibleAreaCenter } from "./coveredArea";

// A typical desktop window and phone screen, in pixels.
const DESKTOP_WIDTH = 1440;
const DESKTOP_HEIGHT = 900;
const PHONE_WIDTH = 390;
const PHONE_HEIGHT = 844;

describe("measureCoveredArea", () => {
  // A map filling the whole window, as on the phone's map view.
  const fullWindowMapRect = { left: 0, right: DESKTOP_WIDTH, bottom: DESKTOP_HEIGHT };
  const fullPhoneMapRect = { left: 0, right: PHONE_WIDTH, bottom: PHONE_HEIGHT };

  it("reports the right-hand strip for a floating desktop card", () => {
    // Arrange: a 360px card, 16px from the map's right edge.
    const cardRect = { top: 16, left: 1064, right: 1424 };

    // Act
    const coveredArea = measureCoveredArea(cardRect, fullWindowMapRect);

    // Assert: from the card's left edge to the map's right edge (card + margin).
    expect(coveredArea).toEqual({ right: 376, bottom: 0 });
  });

  it("measures from the map's edges, not the window's, when the map sits beside a sidebar", () => {
    // Arrange: a 380px sidebar and a 64px navbar, so the map starts at x=380, y=64.
    // The window is 1440 wide; the map's right edge is still at 1440.
    const mapBesideSidebarRect = { left: 380, right: DESKTOP_WIDTH, bottom: DESKTOP_HEIGHT };
    const cardRect = { top: 80, left: 1064, right: 1424 };

    // Act
    const coveredArea = measureCoveredArea(cardRect, mapBesideSidebarRect);

    // Assert: the same 376px strip; the sidebar is not counted as "covered".
    expect(coveredArea).toEqual({ right: 376, bottom: 0 });
  });

  it("reports the bottom strip for a full-width bottom sheet", () => {
    // Arrange: a 300px-tall sheet attached to the map's bottom edge.
    const sheetRect = { top: 544, left: 0, right: PHONE_WIDTH };

    // Act
    const coveredArea = measureCoveredArea(sheetRect, fullPhoneMapRect);

    // Assert
    expect(coveredArea).toEqual({ right: 0, bottom: 300 });
  });

  it("measures a bottom sheet from the map's bottom edge when the map ends above the window's", () => {
    // Arrange: a map that ends 100px above the bottom of the window.
    const shorterMapRect = { left: 0, right: PHONE_WIDTH, bottom: PHONE_HEIGHT - 100 };
    const sheetRect = { top: PHONE_HEIGHT - 400, left: 0, right: PHONE_WIDTH };

    // Act
    const coveredArea = measureCoveredArea(sheetRect, shorterMapRect);

    // Assert
    expect(coveredArea).toEqual({ right: 0, bottom: 300 });
  });

  // Boundary: "full width" means touching both map edges. One pixel short is a side card.
  it("treats an overlay that stops 1px short of the map's left edge as a side card", () => {
    const almostFullWidthRect = { top: 544, left: 1, right: PHONE_WIDTH };
    expect(measureCoveredArea(almostFullWidthRect, fullPhoneMapRect)).toEqual({
      right: PHONE_WIDTH - 1,
      bottom: 0,
    });
  });

  // Weird input: an overlay entirely outside the map never reports a negative size.
  it("reports nothing covered for a side card positioned past the map's right edge", () => {
    const offMapRect = { top: 16, left: DESKTOP_WIDTH + 50, right: DESKTOP_WIDTH + 410 };
    expect(measureCoveredArea(offMapRect, fullWindowMapRect)).toEqual({ right: 0, bottom: 0 });
  });

  it("reports nothing covered for a bottom sheet positioned below the map", () => {
    const belowMapRect = { top: PHONE_HEIGHT + 20, left: 0, right: PHONE_WIDTH };
    expect(measureCoveredArea(belowMapRect, fullPhoneMapRect)).toEqual({ right: 0, bottom: 0 });
  });
});

describe("offsetToVisibleAreaCenter", () => {
  it("doesn't offset when nothing covers the map", () => {
    expect(offsetToVisibleAreaCenter(null)).toEqual([0, 0]);
    expect(offsetToVisibleAreaCenter({ right: 0, bottom: 0 })).toEqual([0, 0]);
  });

  it("shifts left by half the width the desktop card covers", () => {
    expect(offsetToVisibleAreaCenter({ right: 392, bottom: 0 })).toEqual([-196, 0]);
  });

  it("shifts up by half the height the phone bottom sheet covers", () => {
    expect(offsetToVisibleAreaCenter({ right: 0, bottom: 300 })).toEqual([0, -150]);
  });
});
