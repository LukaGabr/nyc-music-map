import {
  NavigationControl,
  type IControl,
  type LngLatLike,
  type MapLibreMap,
  type Subscription,
} from "maplibre-gl";
import { isPitch3D, zoomForTurning3DOn } from "../lib/mapPitch";

// How far the 3D button tilts the map, in degrees (MapLibre's maximum is 60).
const TILTED_3D_PITCH_DEGREES = 60;
// How long the tilt animation takes, in milliseconds. With "reduce motion" on, MapLibre
// skips the animation and jumps, because we never pass `essential: true`.
const PITCH_ANIMATION_DURATION = 800;

// Where turning 3D on should land: this map point, shifted on screen by `offset`
// pixels (e.g. into the middle of the part of the map a card doesn't cover).
export interface CameraFocus {
  center: LngLatLike;
  offset: [number, number];
}

interface NavigationWith3DToggleControlOptions {
  // The 3D buildings layer this control shows and hides.
  buildingsLayerId: string;
  // The zoom the buildings layer starts at (its minzoom).
  buildingsMinZoom: number;
  // Turning 3D on below buildingsMinZoom zooms in to this, so buildings appear.
  turnOn3DZoomWhenTooFarOut: number;
  // Asked at the moment 3D is turned on. null means "nothing in particular": keep
  // the point at the middle of the map where it is.
  getCameraFocusForTurningOn3D: () => CameraFocus | null;
}

// MapLibre's zoom and compass buttons plus a "3D" toggle, all in one pill.
// MapLibre gives each control its own box, so instead of a separate control (a
// second pill) this wraps NavigationControl and adds its button into that box.
// The button and the buildings follow the map's actual pitch, so tilting by hand
// or resetting with the compass keeps them in sync too.
export class NavigationWith3DToggleControl implements IControl {
  private readonly navigationControl = new NavigationControl();
  private readonly buildingsLayerId: string;
  private readonly buildingsMinZoom: number;
  private readonly turnOn3DZoomWhenTooFarOut: number;
  private readonly getCameraFocusForTurningOn3D: () => CameraFocus | null;
  private map: MapLibreMap | null = null;
  private toggleButton: HTMLButtonElement | null = null;
  private pitchSubscriptions: Subscription[] = [];

  constructor({
    buildingsLayerId,
    buildingsMinZoom,
    turnOn3DZoomWhenTooFarOut,
    getCameraFocusForTurningOn3D,
  }: NavigationWith3DToggleControlOptions) {
    this.buildingsLayerId = buildingsLayerId;
    this.buildingsMinZoom = buildingsMinZoom;
    this.turnOn3DZoomWhenTooFarOut = turnOn3DZoomWhenTooFarOut;
    this.getCameraFocusForTurningOn3D = getCameraFocusForTurningOn3D;
  }

  onAdd(map: MapLibreMap): HTMLElement {
    this.map = map;
    // NavigationControl builds the pill (zoom in, zoom out, compass) and returns it.
    const pillContainer = this.navigationControl.onAdd(map);

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "map-3d-toggle";
    toggleButton.textContent = "3D";
    // The visible text never changes; aria-pressed says whether 3D is on.
    toggleButton.setAttribute("aria-label", "3D view");
    toggleButton.title = "3D view";
    toggleButton.addEventListener("click", this.handleToggleClick);
    pillContainer.append(toggleButton);
    this.toggleButton = toggleButton;

    this.pitchSubscriptions = [
      map.on("pitch", this.handlePitch),
      map.on("pitchend", this.handlePitchEnd),
    ];
    this.updateToggleButton(isPitch3D(map.getPitch()));
    return pillContainer;
  }

  // Called by MapLibre on map.remove() (or removeControl).
  onRemove(): void {
    for (const subscription of this.pitchSubscriptions) {
      subscription.unsubscribe();
    }
    this.pitchSubscriptions = [];
    this.toggleButton?.removeEventListener("click", this.handleToggleClick);
    this.toggleButton = null;
    // Removes the whole pill from the page, our button included.
    this.navigationControl.onRemove();
    this.map = null;
  }

  // Decided from the actual pitch, so a press mid-animation or after a hand tilt
  // does what the button currently shows.
  private readonly handleToggleClick = () => {
    const map = this.map;
    if (!map) return;
    if (isPitch3D(map.getPitch())) {
      // Buildings are hidden by handlePitchEnd once the map is flat again.
      map.easeTo({ pitch: 0, duration: PITCH_ANIMATION_DURATION });
    } else {
      // Tilt, and zoom in too if we're too far out for buildings. An explicit center
      // (the selected pin, or else the current middle of the map), so the zoom lands
      // on what the user is looking at rather than on the middle of the whole canvas,
      // which can be hidden under the place card.
      const cameraFocus = this.getCameraFocusForTurningOn3D() ?? {
        center: map.getCenter(),
        offset: [0, 0],
      };
      map.easeTo({
        center: cameraFocus.center,
        offset: cameraFocus.offset,
        pitch: TILTED_3D_PITCH_DEGREES,
        zoom: zoomForTurning3DOn(
          map.getZoom(),
          this.buildingsMinZoom,
          this.turnOn3DZoomWhenTooFarOut,
        ),
        duration: PITCH_ANIMATION_DURATION,
      });
      // Same frame as the start of the tilt, so buildings are there from the start.
      this.setBuildingsVisible(true);
    }
  };

  // Every frame while the pitch changes (button, hand drag or compass). Only reads
  // the pitch, never moves the camera, so it can't fight the user's drag. Shows
  // buildings as soon as the map is tilted, but never hides them mid-tilt.
  private readonly handlePitch = () => {
    if (!this.map) return;
    const mapIs3D = isPitch3D(this.map.getPitch());
    this.updateToggleButton(mapIs3D);
    if (mapIs3D) this.setBuildingsVisible(true);
  };

  // Once a tilt has finished: hide buildings only if the map ended up flat, so they
  // never pop out while the map is still tilted.
  private readonly handlePitchEnd = () => {
    if (!this.map) return;
    if (!isPitch3D(this.map.getPitch())) this.setBuildingsVisible(false);
  };

  // Only touches the page when the state actually changes (pitch fires every frame).
  private updateToggleButton(mapIs3D: boolean) {
    const ariaPressedValue = String(mapIs3D);
    if (this.toggleButton && this.toggleButton.getAttribute("aria-pressed") !== ariaPressedValue) {
      this.toggleButton.setAttribute("aria-pressed", ariaPressedValue);
    }
  }

  // Skipped if the layer doesn't exist (yet, or at all); only changes it when needed.
  private setBuildingsVisible(buildingsVisible: boolean) {
    const map = this.map;
    if (!map?.getLayer(this.buildingsLayerId)) return;
    const visibility = buildingsVisible ? "visible" : "none";
    if (map.getLayoutProperty(this.buildingsLayerId, "visibility") !== visibility) {
      map.setLayoutProperty(this.buildingsLayerId, "visibility", visibility);
    }
  }
}
