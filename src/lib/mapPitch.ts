// The map counts as "3D" once it's tilted more than this many degrees. A small
// margin above 0, so a tiny accidental tilt by hand doesn't switch 3D on.
export const PITCH_3D_THRESHOLD_DEGREES = 5;

// Whether a map pitch (tilt, in degrees; 0 = looking straight down) counts as 3D.
export function isPitch3D(pitchInDegrees: number): boolean {
  return pitchInDegrees > PITCH_3D_THRESHOLD_DEGREES;
}

// The zoom to use when the 3D button turns 3D on: below the zoom where 3D buildings
// start, jump in to the target zoom so buildings actually appear; otherwise keep
// the current zoom.
export function zoomForTurning3DOn(
  currentZoom: number,
  buildingsMinZoom: number,
  targetZoomWhenTooFarOut: number,
): number {
  return currentZoom < buildingsMinZoom ? targetZoomWhenTooFarOut : currentZoom;
}
