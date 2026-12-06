import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";
// "?url": Vite gives us the file's address, not its contents. It's served as its own
// file (dist/assets/cityOutline-<hash>.geojson in a build), which the browser caches,
// so its 575 KB stay out of the JavaScript bundle.
import cityOutlineUrl from "./cityOutline.geojson?url";

// Downloads the outline of the whole city: one Polygon or MultiPolygon (see the README
// for its source; cityOutline.test.ts checks the file really is one). Rejects if the
// request fails, the file isn't valid JSON, or abortSignal cancels it.
export async function fetchCityOutlineShape(
  abortSignal: AbortSignal,
): Promise<Polygon | MultiPolygon> {
  const response = await fetch(cityOutlineUrl, { signal: abortSignal });
  if (!response.ok) throw new Error(`City outline request failed: HTTP ${response.status}`);
  const cityOutline = (await response.json()) as FeatureCollection<Polygon | MultiPolygon>;
  return cityOutline.features[0].geometry;
}
