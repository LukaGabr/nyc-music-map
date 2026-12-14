// A rectangle on screen in pixels, like the one getBoundingClientRect() returns
// (a DOMRect fits this shape as is).
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// Whether two boxes overlap, or come closer than minimumGapPixels to each other.
// With the default 0, edges that only touch do NOT count; with a gap of 4, boxes
// touching or less than 4px apart count, so the two never visibly touch.
export function doBoxesOverlap(boxA: Box, boxB: Box, minimumGapPixels = 0): boolean {
  return (
    boxA.left < boxB.right + minimumGapPixels &&
    boxB.left < boxA.right + minimumGapPixels &&
    boxA.top < boxB.bottom + minimumGapPixels &&
    boxB.top < boxA.bottom + minimumGapPixels
  );
}
