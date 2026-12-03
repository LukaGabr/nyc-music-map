import { describe, expect, it } from "vitest";
import {
  constrainCameraToCity,
  latitudeToWorldY,
  longitudeToWorldX,
  worldXToLongitude,
  worldYToLatitude,
  zoomToFitBounds,
  type CameraPosition,
  type CityCameraLimits,
  type ScreenSize,
} from "./cityCameraConstraint";
import { NYC_BOUNDS, type GeographicBounds } from "./nycBounds";

const WORLD_SIZE_AT_ZOOM_0_PIXELS = 512;

// A box on the equator, where the numbers are easy: 45° wide is exactly 1/8 of the
// world's width; ±10° of latitude is only about 0.056 of its height, so the width is
// what limits fitting it on a square screen.
const equatorBox: GeographicBounds = {
  westLongitude: 0,
  southLatitude: -10,
  eastLongitude: 45,
  northLatitude: 10,
};

const squareScreen: ScreenSize = { width: 512, height: 512 };

function createLimits(overrides: Partial<CityCameraLimits> = {}): CityCameraLimits {
  return {
    cityBounds: equatorBox,
    edgeMarginPixels: 0,
    lowestZoom: 0,
    highestZoom: 22,
    ...overrides,
  };
}

// How many degrees of longitude a number of screen pixels covers at a zoom.
function pixelsToLongitudeDegrees(pixels: number, zoom: number): number {
  return (pixels / (WORLD_SIZE_AT_ZOOM_0_PIXELS * 2 ** zoom)) * 360;
}

describe("map projection helpers", () => {
  it("turn longitudes and latitudes into world fractions and back", () => {
    expect(longitudeToWorldX(-180)).toBe(0);
    expect(longitudeToWorldX(180)).toBe(1);
    expect(latitudeToWorldY(0)).toBeCloseTo(0.5);
    expect(worldXToLongitude(longitudeToWorldX(-73.995))).toBeCloseTo(-73.995, 9);
    expect(worldYToLatitude(latitudeToWorldY(40.73))).toBeCloseTo(40.73, 9);
  });

  it("put the north above the south (smaller y)", () => {
    expect(latitudeToWorldY(10)).toBeLessThan(latitudeToWorldY(-10));
  });
});

describe("zoomToFitBounds", () => {
  it("fits the box exactly at zoom 3 on a 512 px screen with no margin", () => {
    // 512 px / (1/8 of a 512 px world) = 8 = 2³.
    expect(zoomToFitBounds(equatorBox, squareScreen, 0)).toBeCloseTo(3);
  });

  it("leaves the margin free on every side", () => {
    // 512 - 2 × 64 = 384 px for the box: 384 / 64 = 6.
    expect(zoomToFitBounds(equatorBox, squareScreen, 64)).toBeCloseTo(Math.log2(6));
  });

  it("has no answer for a hidden map or one smaller than its margins", () => {
    expect(zoomToFitBounds(equatorBox, { width: 0, height: 0 }, 0)).toBe(-Infinity);
    expect(zoomToFitBounds(equatorBox, { width: 100, height: 40 }, 20)).toBe(-Infinity);
  });
});

describe("constrainCameraToCity", () => {
  describe("zoom", () => {
    it("raises a zoom below the one where the city fits", () => {
      const camera = constrainCameraToCity(
        { longitude: 22.5, latitude: 0, zoom: 1 },
        squareScreen,
        createLimits(),
      );
      expect(camera.zoom).toBeCloseTo(3);
    });

    it("keeps a zoom that is already close enough", () => {
      const camera = constrainCameraToCity(
        { longitude: 22.5, latitude: 0, zoom: 5 },
        squareScreen,
        createLimits(),
      );
      expect(camera.zoom).toBe(5);
    });

    it("never goes above the highest zoom", () => {
      const camera = constrainCameraToCity(
        { longitude: 22.5, latitude: 0, zoom: 10 },
        squareScreen,
        createLimits({ highestZoom: 4 }),
      );
      expect(camera.zoom).toBe(4);
    });

    it("falls back to the lowest zoom on a hidden map", () => {
      const camera = constrainCameraToCity(
        { longitude: 22.5, latitude: 0, zoom: 1 },
        { width: 0, height: 0 },
        createLimits({ lowestZoom: 2 }),
      );
      expect(camera.zoom).toBe(2);
    });
  });

  describe("zoomed in (screen smaller than the city)", () => {
    const edgeMarginPixels = 32;
    const zoom = 5;

    it("stops the screen's left edge the margin past the city's west edge", () => {
      // Act: ask for a center far west of the box.
      const camera = constrainCameraToCity(
        { longitude: -100, latitude: 0, zoom },
        squareScreen,
        createLimits({ edgeMarginPixels }),
      );

      // Assert
      const screenLeftEdgeLongitude =
        camera.longitude - pixelsToLongitudeDegrees(squareScreen.width / 2, zoom);
      expect(screenLeftEdgeLongitude).toBeCloseTo(
        equatorBox.westLongitude - pixelsToLongitudeDegrees(edgeMarginPixels, zoom),
        9,
      );
      expect(camera.latitude).toBeCloseTo(0, 9);
    });

    it("leaves a center well inside the city where it is", () => {
      const requestedCamera: CameraPosition = { longitude: 20, latitude: 0, zoom };
      const camera = constrainCameraToCity(
        requestedCamera,
        squareScreen,
        createLimits({ edgeMarginPixels }),
      );
      expect(camera.longitude).toBeCloseTo(requestedCamera.longitude, 9);
      expect(camera.latitude).toBeCloseTo(requestedCamera.latitude, 9);
    });
  });

  describe("zoomed out (screen bigger than the city)", () => {
    // Wide enough that height decides the fit, leaving spare room at the sides.
    const wideScreen: ScreenSize = { width: 2048, height: 512 };
    // Tall enough that width decides the fit, leaving spare room above and below.
    const tallScreen: ScreenSize = { width: 512, height: 2048 };

    it("centers the city across when the screen is wider than it (no sliding sideways)", () => {
      // Act: ask for a center far west of the box.
      const camera = constrainCameraToCity(
        { longitude: -100, latitude: 0, zoom: 0 },
        wideScreen,
        createLimits(),
      );

      // Assert: halfway between 0° and 45°.
      expect(camera.longitude).toBeCloseTo(22.5, 9);
    });

    it("centers the city up-down when the screen is taller than it (no sliding north or south)", () => {
      // Act: ask for a center far north of the box.
      const camera = constrainCameraToCity(
        { longitude: 22.5, latitude: 50, zoom: 0 },
        tallScreen,
        createLimits(),
      );

      // Assert: the box is ±10°, so its middle is the equator.
      expect(camera.latitude).toBeCloseTo(0, 9);
    });

    it("starts panning only once the screen is smaller than the city", () => {
      // Arrange: at zoom 5 the box is 2048 px wide (2112 px with the margins), just
      // wider than the screen, so only a sliver of panning; at zoom 6 it's 4096 px.
      const limits = createLimits({ edgeMarginPixels: 32 });

      // Act
      const cameraJustPastFit = constrainCameraToCity(
        { longitude: 30, latitude: 0, zoom: 5 },
        wideScreen,
        limits,
      );
      const cameraZoomedIn = constrainCameraToCity(
        { longitude: 30, latitude: 0, zoom: 6 },
        wideScreen,
        limits,
      );

      // Assert: 30° is out of reach at zoom 5, reachable one zoom further in.
      expect(cameraJustPastFit.longitude).toBeLessThan(30);
      expect(cameraZoomedIn.longitude).toBeCloseTo(30, 9);
    });
  });

  // The promise behind all of this: wherever you drag and however far you zoom, part of
  // the city stays on screen (at least the screen or the city, minus the margin).
  describe("never lets New York City leave the screen", () => {
    const edgeMarginPixels = 40;
    const limits = createLimits({
      cityBounds: NYC_BOUNDS,
      edgeMarginPixels,
      lowestZoom: 7,
      highestZoom: 22,
    });
    const screens: ScreenSize[] = [
      { width: 375, height: 740 }, // phone, portrait
      { width: 844, height: 340 }, // phone, landscape
      { width: 1600, height: 830 }, // wide desktop
      { width: 700, height: 830 }, // narrow desktop window
    ];
    const requestedLongitudes = [-80, -74.5, -73.95, -73.2, -60];
    const requestedLatitudes = [30, 40.3, 40.7, 41.2, 50];
    const requestedZooms = [0, 9, 12, 15, 18];

    // How many screen pixels two ranges share.
    function overlapPixels(start: number, end: number, otherStart: number, otherEnd: number) {
      return Math.min(end, otherEnd) - Math.max(start, otherStart);
    }

    it.each(screens)("on a $width × $height screen", (screen) => {
      for (const longitude of requestedLongitudes) {
        for (const latitude of requestedLatitudes) {
          for (const zoom of requestedZooms) {
            // Act
            const camera = constrainCameraToCity({ longitude, latitude, zoom }, screen, limits);

            // Assert, in world pixels at the resulting zoom.
            const worldSize = WORLD_SIZE_AT_ZOOM_0_PIXELS * 2 ** camera.zoom;
            const centerX = longitudeToWorldX(camera.longitude) * worldSize;
            const centerY = latitudeToWorldY(camera.latitude) * worldSize;
            const cityWest = longitudeToWorldX(NYC_BOUNDS.westLongitude) * worldSize;
            const cityEast = longitudeToWorldX(NYC_BOUNDS.eastLongitude) * worldSize;
            const cityNorth = latitudeToWorldY(NYC_BOUNDS.northLatitude) * worldSize;
            const citySouth = latitudeToWorldY(NYC_BOUNDS.southLatitude) * worldSize;
            const label = `request (${longitude}, ${latitude}) at zoom ${zoom}`;

            const sharedWidth = overlapPixels(
              centerX - screen.width / 2,
              centerX + screen.width / 2,
              cityWest,
              cityEast,
            );
            const sharedHeight = overlapPixels(
              centerY - screen.height / 2,
              centerY + screen.height / 2,
              cityNorth,
              citySouth,
            );
            expect(sharedWidth, label).toBeGreaterThanOrEqual(
              Math.min(screen.width, cityEast - cityWest) - edgeMarginPixels - 1e-6,
            );
            expect(sharedHeight, label).toBeGreaterThanOrEqual(
              Math.min(screen.height, citySouth - cityNorth) - edgeMarginPixels - 1e-6,
            );
          }
        }
      }
    });
  });

  it("leaves a valid camera unchanged (the math converts there and back exactly)", () => {
    const greenwichVillageCamera: CameraPosition = {
      longitude: -73.995,
      latitude: 40.73,
      zoom: 15,
    };
    const camera = constrainCameraToCity(
      greenwichVillageCamera,
      { width: 1000, height: 800 },
      createLimits({ cityBounds: NYC_BOUNDS, edgeMarginPixels: 40, lowestZoom: 7 }),
    );
    expect(camera.longitude).toBeCloseTo(greenwichVillageCamera.longitude, 9);
    expect(camera.latitude).toBeCloseTo(greenwichVillageCamera.latitude, 9);
    expect(camera.zoom).toBe(greenwichVillageCamera.zoom);
  });

  it("doesn't change its inputs", () => {
    // Arrange
    const requestedCamera: CameraPosition = { longitude: -100, latitude: 0, zoom: 1 };
    const limits = createLimits();
    const requestedCameraBefore = structuredClone(requestedCamera);
    const limitsBefore = structuredClone(limits);

    // Act
    constrainCameraToCity(requestedCamera, squareScreen, limits);

    // Assert
    expect(requestedCamera).toEqual(requestedCameraBefore);
    expect(limits).toEqual(limitsBefore);
  });
});
