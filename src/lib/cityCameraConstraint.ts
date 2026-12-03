import type { GeographicBounds } from "./nycBounds";

// MapLibre's whole world is 512 px wide at zoom 0, and doubles with each zoom level.
const WORLD_SIZE_AT_ZOOM_0_PIXELS = 512;

export interface ScreenSize {
  width: number;
  height: number;
}

export interface CameraPosition {
  longitude: number;
  latitude: number;
  zoom: number;
}

export interface CityCameraLimits {
  cityBounds: GeographicBounds;
  // Room left around the city when zoomed all the way out, and how far past its edges
  // the screen may go when zoomed in. In screen pixels, so it looks the same at any zoom.
  edgeMarginPixels: number;
  lowestZoom: number;
  highestZoom: number;
}

// Web Mercator, the map's projection, as fractions of the world: x runs from 0 (180° W)
// to 1 (180° E), y from 0 (the map's top edge) to 1 (its bottom edge).
export function longitudeToWorldX(longitude: number): number {
  return (longitude + 180) / 360;
}

export function latitudeToWorldY(latitude: number): number {
  const latitudeInRadians = (latitude * Math.PI) / 180;
  return (1 - Math.log(Math.tan(Math.PI / 4 + latitudeInRadians / 2)) / Math.PI) / 2;
}

export function worldXToLongitude(worldX: number): number {
  return worldX * 360 - 180;
}

export function worldYToLatitude(worldY: number): number {
  return (Math.atan(Math.sinh(Math.PI * (1 - 2 * worldY))) * 180) / Math.PI;
}

// The zoom at which the bounds just fit the screen with marginPixels on every side
// (the tighter of width and height decides), or -Infinity if the screen has no room
// (e.g. a hidden 0×0 map).
export function zoomToFitBounds(
  bounds: GeographicBounds,
  screenSize: ScreenSize,
  marginPixels: number,
): number {
  const availableWidth = screenSize.width - 2 * marginPixels;
  const availableHeight = screenSize.height - 2 * marginPixels;
  if (availableWidth <= 0 || availableHeight <= 0) return -Infinity;
  const boundsWorldWidth =
    longitudeToWorldX(bounds.eastLongitude) - longitudeToWorldX(bounds.westLongitude);
  const boundsWorldHeight =
    latitudeToWorldY(bounds.southLatitude) - latitudeToWorldY(bounds.northLatitude);
  const worldSizeThatFits = Math.min(
    availableWidth / boundsWorldWidth,
    availableHeight / boundsWorldHeight,
  );
  return Math.log2(worldSizeThatFits / WORLD_SIZE_AT_ZOOM_0_PIXELS);
}

// One direction (across or up-down), in world pixels. A screen smaller than the fence
// must stay inside it, so you can pan up to the fence's edges. A screen as big as the
// fence or bigger shows all of it, centered: no sliding around in the spare room.
// The two cases meet smoothly: as you zoom in, the allowed range starts as a single
// point (the middle) and grows, so the map never jumps.
function clampCenterOnAxis(
  requestedCenter: number,
  halfScreenSize: number,
  fenceStart: number,
  fenceEnd: number,
): number {
  const lowestCenter = fenceStart + halfScreenSize;
  const highestCenter = fenceEnd - halfScreenSize;
  if (lowestCenter >= highestCenter) return (fenceStart + fenceEnd) / 2;
  return Math.min(Math.max(requestedCenter, lowestCenter), highestCenter);
}

// Where the camera may be so the city never leaves the screen:
// - never zoomed out further than "the whole city, plus the margin, fits";
// - zoomed in, the screen stays within the margin past the city's edges;
// - zoomed out (screen bigger than the city on an axis), the city is centered on that
//   axis and can't slide.
// MapLibre calls this (through MapView) for every requested camera position.
export function constrainCameraToCity(
  requestedCamera: CameraPosition,
  screenSize: ScreenSize,
  limits: CityCameraLimits,
): CameraPosition {
  const { cityBounds, edgeMarginPixels, lowestZoom, highestZoom } = limits;
  const zoomWhereCityFits = zoomToFitBounds(cityBounds, screenSize, edgeMarginPixels);
  const zoom = Math.min(Math.max(requestedCamera.zoom, lowestZoom, zoomWhereCityFits), highestZoom);

  const worldSize = WORLD_SIZE_AT_ZOOM_0_PIXELS * 2 ** zoom;
  const centerX = clampCenterOnAxis(
    longitudeToWorldX(requestedCamera.longitude) * worldSize,
    screenSize.width / 2,
    longitudeToWorldX(cityBounds.westLongitude) * worldSize - edgeMarginPixels,
    longitudeToWorldX(cityBounds.eastLongitude) * worldSize + edgeMarginPixels,
  );
  const centerY = clampCenterOnAxis(
    latitudeToWorldY(requestedCamera.latitude) * worldSize,
    screenSize.height / 2,
    latitudeToWorldY(cityBounds.northLatitude) * worldSize - edgeMarginPixels,
    latitudeToWorldY(cityBounds.southLatitude) * worldSize + edgeMarginPixels,
  );
  return {
    longitude: worldXToLongitude(centerX / worldSize),
    latitude: worldYToLatitude(centerY / worldSize),
    zoom,
  };
}
