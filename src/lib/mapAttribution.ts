import type { StyleSpecification } from "maplibre-gl";

// Returns a copy of the map style in which one source shows the given credits instead
// of the ones its tile data brings along. If the style has no such source, the style
// is returned unchanged (MapLibre then shows the data's own credits). Image and video
// sources have no credits field in MapLibre's style format, so those are left unchanged
// too.
export function withSourceAttribution(
  style: StyleSpecification,
  sourceId: string,
  attribution: string,
): StyleSpecification {
  const source = style.sources[sourceId];
  if (!source || source.type === "image" || source.type === "video") return style;
  return { ...style, sources: { ...style.sources, [sourceId]: { ...source, attribution } } };
}
