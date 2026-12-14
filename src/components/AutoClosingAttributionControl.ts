import {
  AttributionControl,
  type AttributionControlOptions,
  type ControlPosition,
  type IControl,
  type MapLibreMap,
  type Subscription,
} from "maplibre-gl";
import { closeCompactAttribution } from "../lib/attributionClosing";

// How long the compact credits stay open after the map loads. OpenStreetMap's
// attribution guidelines allow collapsing them after 5 seconds or on interaction.
const AUTO_CLOSE_DELAY_MS = 5000;

// MapLibre's attribution control, plus: the compact credits (next to the ⓘ) close on
// their own 5 s after the map loads, and whenever the map is clicked, starts moving
// (drag, zoom, rotate, tilt or a glide) or is resized. The ⓘ still toggles them. In
// non-compact mode (a full credits line) nothing is ever closed.
export class AutoClosingAttributionControl implements IControl {
  private readonly attributionControl: AttributionControl;
  private attributionElement: HTMLElement | null = null;
  private mapSubscriptions: Subscription[] = [];
  private autoCloseTimeoutId: ReturnType<typeof setTimeout> | undefined;

  constructor(options: AttributionControlOptions) {
    this.attributionControl = new AttributionControl(options);
  }

  getDefaultPosition(): ControlPosition {
    return this.attributionControl.getDefaultPosition();
  }

  onAdd(map: MapLibreMap): HTMLElement {
    // Added after MapLibre's own listeners, so ours run last: if MapLibre opens the
    // credits on a resize, we close them right after.
    this.attributionElement = this.attributionControl.onAdd(map);
    this.mapSubscriptions = [
      map.on("click", this.close),
      map.on("movestart", this.close),
      map.on("resize", this.close),
      map.on("load", () => {
        this.autoCloseTimeoutId = setTimeout(this.close, AUTO_CLOSE_DELAY_MS);
      }),
    ];
    return this.attributionElement;
  }

  onRemove(): void {
    clearTimeout(this.autoCloseTimeoutId);
    for (const subscription of this.mapSubscriptions) subscription.unsubscribe();
    this.mapSubscriptions = [];
    this.attributionControl.onRemove();
    this.attributionElement = null;
  }

  private close = () => {
    if (this.attributionElement) closeCompactAttribution(this.attributionElement);
  };
}
