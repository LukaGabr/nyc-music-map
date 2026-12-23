// A point on the screen, in pixels.
interface ScreenPosition {
  x: number;
  y: number;
}

export interface PinOnScreen {
  placeId: string;
  screenPosition: ScreenPosition;
}

// The pin closest to the clicked point, or undefined if there are none.
// If two are equally close, the first one in the list wins.
export function findNearestPin(
  clickedPosition: ScreenPosition,
  pins: readonly PinOnScreen[],
): PinOnScreen | undefined {
  let nearestPin: PinOnScreen | undefined;
  let nearestDistance = Infinity;
  for (const pin of pins) {
    const distance = Math.hypot(
      pin.screenPosition.x - clickedPosition.x,
      pin.screenPosition.y - clickedPosition.y,
    );
    if (distance < nearestDistance) {
      nearestPin = pin;
      nearestDistance = distance;
    }
  }
  return nearestPin;
}
