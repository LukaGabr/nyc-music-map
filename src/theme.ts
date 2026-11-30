import type { PlaceCategory } from "./types/place";

// Colors needed by code that can't read CSS variables (MapLibre draws on a canvas,
// so it never sees index.css). Keep COLOR_ACCENT in sync with --color-accent there.
export const COLOR_ACCENT = "#D9412B";

// One pin color per category. Typed as Record<PlaceCategory, string>, so adding a
// category to PLACE_CATEGORIES without a color here is a TypeScript error.
// All colors have at least 3:1 contrast on the light map, and stay distinguishable
// for the most common kinds of red-green color blindness.
export const CATEGORY_COLORS: Record<PlaceCategory, string> = {
  venue: COLOR_ACCENT, // red
  studio: "#2D5BD0", // blue
  album_location: "#A0329B", // magenta
  historic_spot: "#0E6E6A", // teal
  residence: "#5E4B3C", // warm brown
};

// White ring around each pin so it stands out from streets and labels.
export const PIN_OUTLINE_COLOR = "#FFFFFF";
