// Pure geometry helpers (no React, no MapLibre) for "how much of the map is hidden
// behind an overlay like the details card". Easy to unit-test with plain objects.

// How many pixels of the map are covered, measured from the map's right and bottom edges.
export interface CoveredArea {
  right: number;
  bottom: number;
}

// The parts of a measured box we need (a DOMRect has these, and more). Both rects are
// in the same coordinates (e.g. both from getBoundingClientRect), so the math works
// wherever the map sits on the page: next to a sidebar, below a navbar, anywhere.
type OverlayRect = Pick<DOMRectReadOnly, "top" | "left" | "right">;
type ContainerRect = Pick<DOMRectReadOnly, "left" | "right" | "bottom">;

// Works out which edge of the map container an overlay covers from where the overlay
// actually is, so this file doesn't need to know the CSS breakpoint or the card's width:
// - full container width (the mobile bottom sheet): it covers the bottom, by its height;
// - otherwise (the desktop floating card): it covers the right, from its left edge.
export function measureCoveredArea(
  overlayRect: OverlayRect,
  containerRect: ContainerRect,
): CoveredArea {
  const spansFullWidth =
    overlayRect.left <= containerRect.left && overlayRect.right >= containerRect.right;
  if (spansFullWidth) {
    return { right: 0, bottom: Math.max(0, containerRect.bottom - overlayRect.top) };
  }
  return { right: Math.max(0, containerRect.right - overlayRect.left), bottom: 0 };
}

// True when a point on the map (e.g. a pin, in pixels from the map's top-left corner)
// is inside the uncovered part of the map, with at least `comfortMargin` pixels of room
// from every edge of that part.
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
