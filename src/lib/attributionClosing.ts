// The few parts of the attribution element this needs (a fake can stand in for tests).
export interface AttributionElement {
  classList: Pick<DOMTokenList, "contains" | "remove">;
  hasAttribute(name: string): boolean;
  removeAttribute(name: string): void;
}

// MapLibre's class for "compact attribution, credits showing next to the ⓘ".
const COMPACT_SHOW_CLASS = "maplibregl-compact-show";

// Whether the compact credits are fully open: MapLibre's "showing" class AND the
// <details> element's "open". A click on the ⓘ sets them one after the other (MapLibre's
// click handler adds the class, then the browser opens the <details>); in between, the
// credits text isn't laid out yet, so that moment must not count as open.
export function areCompactCreditsOpen(attributionElement: AttributionElement): boolean {
  return (
    attributionElement.classList.contains(COMPACT_SHOW_CLASS) &&
    attributionElement.hasAttribute("open")
  );
}

// Closes the compact credits back to just the ⓘ, the same as MapLibre's ⓘ click does:
// both its class and the <details> element's "open" go off, so the next click opens it
// again. Does nothing when the credits aren't open in compact mode (a non-compact map's
// full line, or already closed). Returns whether it closed anything.
export function closeCompactAttribution(attributionElement: AttributionElement): boolean {
  if (!attributionElement.classList.contains(COMPACT_SHOW_CLASS)) return false;
  attributionElement.classList.remove(COMPACT_SHOW_CLASS);
  attributionElement.removeAttribute("open");
  return true;
}
