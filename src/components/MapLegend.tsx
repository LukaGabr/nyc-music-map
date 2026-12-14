import type { Ref } from "react";
import { CATEGORY_COLORS } from "../theme";
import { CATEGORY_LABELS, PLACE_CATEGORIES } from "../types/place";
import "./MapLegend.css";

// One entry per category, in PLACE_CATEGORIES order. Built once when this file loads,
// because categories, labels and colors never change while the app runs.
const LEGEND_ITEMS = PLACE_CATEGORIES.map((category) => ({
  category,
  label: CATEGORY_LABELS[category],
  color: CATEGORY_COLORS[category],
}));

// A key to the pin colors, shown over the bottom of the map. Display only.
// role="list": Safari drops list semantics from a <ul> styled with list-style: none,
// so VoiceOver wouldn't say "list, 5 items" without it.
// The dots are decorative (aria-hidden); the text labels carry the meaning.
interface MapLegendProps {
  ref?: Ref<HTMLUListElement>;
}

function MapLegend({ ref }: MapLegendProps) {
  return (
    <ul ref={ref} className="map-legend" role="list" aria-label="Map legend">
      {LEGEND_ITEMS.map((legendItem) => (
        <li key={legendItem.category} className="map-legend__item">
          <span
            className="map-legend__dot"
            aria-hidden="true"
            // Same fill color as the pins on the map.
            style={{ backgroundColor: legendItem.color }}
          />
          {legendItem.label}
        </li>
      ))}
    </ul>
  );
}

export default MapLegend;
