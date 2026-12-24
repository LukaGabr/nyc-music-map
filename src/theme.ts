import type { PlaceCategory } from "./types/place";

// Colors needed by code that can't read CSS variables (MapLibre draws on a canvas,
// so it never sees index.css). COLOR_ACCENT, the red of the venue pins, is only here.
export const COLOR_ACCENT = "#D9412B";
// Keep in sync with --color-paper in index.css.
export const COLOR_PAPER = "#F5F5F2";
// Keep in sync with --color-ink in index.css.
export const COLOR_INK = "#111214";
// Keep in sync with --color-ink-muted in index.css.
export const COLOR_INK_MUTED = "#55575D";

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
  tribute: "#203360", // night blue
};

// White ring around each pin so it stands out from streets and labels.
export const PIN_OUTLINE_COLOR = "#FFFFFF";

// Dark ring around the selected pin, so it reads as "this one" against the white rings.
export const SELECTED_PIN_OUTLINE_COLOR = COLOR_INK;

// 3D buildings: a pale, warm off-white, like a paper architecture model. Only a hair
// darker than the map's own background (#F2F3F0), so roofs barely differ from the
// ground; the soft light in MapView shades the walls a little darker.
export const BUILDING_COLOR = "#EEECE7";

// Outline around each selected neighborhood: the muted ink of our secondary text. Dark
// enough to read on the pale base map (about 6.5:1 on its #F2F3F0 ground, more on its
// white streets) but calmer than full ink. Not a pin color, so it never reads as a
// category, and not the accent red, which already means "venue".
export const NEIGHBORHOOD_OUTLINE_COLOR = COLOR_INK_MUTED;

// Fog over the part of the map we're not focusing on (outside the selected
// neighborhoods, or outside the city when none is selected): a light veil of our ink
// color. The base map is already pale paper, so paper-colored fog barely showed; 12% ink
// makes the focus area read brighter while the streets outside stay readable.
export const MAP_FOG_COLOR = COLOR_INK;
export const MAP_FOG_OPACITY = 0.12;
