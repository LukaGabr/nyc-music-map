// Pure geometry helpers (no React, no MapLibre) for "how much of the map is hidden
// behind an overlay like the details card". Easy to unit-test with plain objects.

// How many pixels of the map are covered, measured from the right and bottom edges.
export interface CoveredArea {
  right: number;
  bottom: number;
}

// The parts of a measured element's box we need (a DOMRect has these, and more).
type OverlayRect = Pick<DOMRectReadOnly, "top" | "left" | "right">;

// Works out which edge an overlay covers from where it actually is on screen,
// so this file doesn't need to know the CSS breakpoint or the card's width:
// - full width (the mobile bottom sheet): it covers the bottom, by its height;
// - otherwise (the desktop floating card): it covers the right, from its left edge.
// Assumes the map fills the whole viewport, which it currently does.
export function measureCoveredArea(
  overlayRect: OverlayRect,
  viewportWidth: number,
  viewportHeight: number,
): CoveredArea {
  const spansFullWidth = overlayRect.left <= 0 && overlayRect.right >= viewportWidth;
  if (spansFullWidth) {
    return { right: 0, bottom: Math.max(0, viewportHeight - overlayRect.top) };
  }
  return { right: Math.max(0, viewportWidth - overlayRect.left), bottom: 0 };
}

// True when a screen point (e.g. a pin) is inside the uncovered part of the map,
// with at least `comfortMargin` pixels of room from every edge of that part.
export function isPointComfortablyVisible(
  point: { x: number; y: number },
  mapSize: { width: number; height: number },
  coveredArea: CoveredArea,
  comfortMargin: number,
): boolean {
  const uncoveredRight = mapSize.width - coveredArea.right;
  const uncoveredBottom = mapSize.height - coveredArea.bottom;
  return (
    point.x >= comfortMargin &&
    point.x <= uncoveredRight - comfortMargin &&
    point.y >= comfortMargin &&
    point.y <= uncoveredBottom - comfortMargin
  );
}
