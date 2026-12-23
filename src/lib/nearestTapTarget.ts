// A point on the screen, in pixels.
interface ScreenPosition {
  x: number;
  y: number;
}

// Something on the map you can tap: a place's pin, or a cluster of places.
export type TapTarget =
  | { kind: "place"; placeId: string; screenPosition: ScreenPosition }
  | {
      kind: "cluster";
      clusterId: number;
      // [longitude, latitude]
      clusterCenter: [number, number];
      screenPosition: ScreenPosition;
    };

// The tap target closest to the clicked point, or undefined if there are none.
// If two are equally close, the first one in the list wins.
export function findNearestTapTarget(
  clickedPosition: ScreenPosition,
  tapTargets: readonly TapTarget[],
): TapTarget | undefined {
  let nearestTapTarget: TapTarget | undefined;
  let nearestDistance = Infinity;
  for (const tapTarget of tapTargets) {
    const distance = Math.hypot(
      tapTarget.screenPosition.x - clickedPosition.x,
      tapTarget.screenPosition.y - clickedPosition.y,
    );
    if (distance < nearestDistance) {
      nearestTapTarget = tapTarget;
      nearestDistance = distance;
    }
  }
  return nearestTapTarget;
}
