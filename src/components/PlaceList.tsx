import { useEffect, useRef } from "react";
import { formatArtists, formatListNumber, formatStreetAddress } from "../lib/placeFormatting";
import { CATEGORY_COLORS } from "../theme";
import { CATEGORY_LABELS, type Place } from "../types/place";
import "./PlaceList.css";

interface PlaceListProps {
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
}

function PlaceList({ places, selectedPlaceId, onSelectPlace }: PlaceListProps) {
  // The row button for each place id, so we can scroll the selected one into view.
  const rowButtonsByPlaceId = useRef(new Map<string, HTMLButtonElement>());

  // When the selection changes (e.g. a pin was clicked on the map), scroll its row into
  // view. block: "nearest" does nothing if the row is already fully visible, so clicking
  // a row in the list never makes the list jump. Smooth vs instant scrolling comes from
  // the CSS (scroll-behavior), which respects prefers-reduced-motion.
  useEffect(() => {
    if (selectedPlaceId === null) return;
    rowButtonsByPlaceId.current.get(selectedPlaceId)?.scrollIntoView({ block: "nearest" });
  }, [selectedPlaceId]);

  return (
    <ul className="place-list">
      {places.map((place, placeIndex) => {
        const isSelected = place.id === selectedPlaceId;
        const metaParts = [formatArtists(place.artists), CATEGORY_LABELS[place.category]].filter(
          (metaPart) => metaPart !== null,
        );
        const streetAddress = formatStreetAddress(place.address);

        return (
          <li key={place.id}>
            {/* A real <button>: reachable with Tab, activated with Enter or Space, and
                announced as a button. aria-current marks the selected place as "current". */}
            <button
              type="button"
              className="place-list__row"
              aria-current={isSelected ? "true" : undefined}
              onClick={() => onSelectPlace(place.id)}
              ref={(rowButton) => {
                if (rowButton) rowButtonsByPlaceId.current.set(place.id, rowButton);
                // React 19: a ref callback can return a cleanup, run when the row goes away.
                return () => {
                  rowButtonsByPlaceId.current.delete(place.id);
                };
              }}
            >
              {/* The number is decoration (screen readers already say "item 2 of 5"),
                  colored with the place's pin color to link the row to the map. */}
              <span
                className="place-list__number"
                style={{ color: CATEGORY_COLORS[place.category] }}
                aria-hidden="true"
              >
                {formatListNumber(placeIndex)}
              </span>
              <span className="place-list__text">
                <span className="place-list__name">{place.name}</span>
                <span className="place-list__meta">{metaParts.join(" · ")}</span>
                {streetAddress && <span className="place-list__street">{streetAddress}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default PlaceList;
