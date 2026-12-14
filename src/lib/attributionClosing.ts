// The few parts of the attribution element this needs (a fake can stand in for tests).
export interface AttributionElement {
  classList: Pick<DOMTokenList, "contains" | "remove">;
  removeAttribute(name: string): void;
}

// MapLibre's class for "compact attribution, credits showing next to the ⓘ".
const COMPACT_SHOW_CLASS = "maplibregl-compact-show";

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
