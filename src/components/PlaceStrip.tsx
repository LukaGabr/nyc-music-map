import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatStreetAddress } from "../lib/placeFormatting";
import { CATEGORY_COLORS } from "../theme";
import { CATEGORY_LABELS, type Place } from "../types/place";
import "./PlaceStrip.css";

// How much of the visible part an arrow scrolls: most of it, so the last item seen stays
// in view and it's clear where you are.
const ARROW_SCROLL_FRACTION = 0.8;

// Does nothing if the item is already fully visible. Smooth or instant comes from the CSS,
// which respects prefers-reduced-motion.
function scrollFullyIntoView(item: Element | null) {
  item?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

interface PlaceStripProps {
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
  // Shown instead of the places when there are none.
  noPlacesMessage: ReactNode;
}

// The places on big screens: one row under the map that scrolls sideways. Other screens
// show them in the sidebar's list.
function PlaceStrip({ places, selectedPlaceId, onSelectPlace, noPlacesMessage }: PlaceStripProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [hasMoreOnLeft, setHasMoreOnLeft] = useState(false);
  const [hasMoreOnRight, setHasMoreOnRight] = useState(false);

  // 1px of tolerance: browsers can report fractions of a pixel.
  const updateArrows = () => {
    const list = listRef.current;
    if (!list) return;
    setHasMoreOnLeft(list.scrollLeft > 1);
    setHasMoreOnRight(list.scrollLeft + list.clientWidth < list.scrollWidth - 1);
  };

  // Scrolls the selected place into view and updates the arrows, whenever the places, the
  // selection or the strip's width change.
  // A ResizeObserver also reports once right after it starts observing.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const resizeObserver = new ResizeObserver(() => {
      scrollFullyIntoView(list.querySelector('[aria-current="true"]'));
      updateArrows();
    });
    resizeObserver.observe(list);
    return () => resizeObserver.disconnect();
  }, [places, selectedPlaceId]);

  const scrollByMostOfAPage = (direction: -1 | 1) => {
    const list = listRef.current;
    list?.scrollBy({ left: direction * ARROW_SCROLL_FRACTION * list.clientWidth });
  };

  return (
    <section className="place-strip" aria-label="Places">
      {places.length === 0 ? (
        noPlacesMessage
      ) : (
        <>
          {/* aria-disabled, not disabled: a disabled button would lose the keyboard focus. */}
          <button
            type="button"
            className="place-strip__arrow"
            aria-label="Scroll left"
            aria-disabled={!hasMoreOnLeft}
            onClick={() => scrollByMostOfAPage(-1)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>

          <ul
            ref={listRef}
            className="place-strip__list"
            onScroll={updateArrows}
            onFocus={(event) => {
              // Browsers may leave a partly visible item as it is. Keyboard focus only, so an
              // item never moves away under a mouse click.
              if (event.target.matches(":focus-visible")) scrollFullyIntoView(event.target);
            }}
          >
            {places.map((place) => (
              <li key={place.id} className="place-strip__item">
                <button
                  type="button"
                  className="place-strip__button"
                  aria-current={place.id === selectedPlaceId ? "true" : undefined}
                  onClick={() => onSelectPlace(place.id)}
                >
                  <span className="place-strip__name">{place.name}</span>
                  <span className="place-strip__meta">
                    <span
                      className="place-strip__dot"
                      style={{ backgroundColor: CATEGORY_COLORS[place.category] }}
                    />
                    {[CATEGORY_LABELS[place.category], formatStreetAddress(place.address)]
                      .filter((metaPart) => metaPart !== null)
                      .join(" · ")}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="place-strip__arrow"
            aria-label="Scroll right"
            aria-disabled={!hasMoreOnRight}
            onClick={() => scrollByMostOfAPage(1)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </>
      )}
    </section>
  );
}

export default PlaceStrip;
