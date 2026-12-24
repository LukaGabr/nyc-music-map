import { useId, useRef, type ReactNode, type Ref, type RefObject } from "react";
import type { Place } from "../types/place";
import PlaceList from "./PlaceList";
import SearchBox from "./SearchBox";
import "./Sidebar.css";

interface SidebarProps {
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
  searchQuery: string;
  onSearchQueryChange: (searchQuery: string) => void;
  headerSearchInputRef: RefObject<HTMLInputElement | null>;
  filterDropdowns: ReactNode;
  decadeRangeSlider: ReactNode;
  placeCountRow: ReactNode;
  // The group around the filters, so "Clear filters" can move the focus here.
  filtersRef: Ref<HTMLDivElement>;
  someFilterIsActive: boolean;
  onClearFilters: () => void;
}

function Sidebar({
  places,
  selectedPlaceId,
  onSelectPlace,
  searchQuery,
  onSearchQueryChange,
  headerSearchInputRef,
  filterDropdowns,
  decadeRangeSlider,
  placeCountRow,
  filtersRef,
  someFilterIsActive,
  onClearFilters,
}: SidebarProps) {
  const titleId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // The empty message names what's hiding the places: the search text, the filters,
  // or both. (Without this, a filter with no matches would read: No places match "".)
  const trimmedSearchQuery = searchQuery.trim();
  const emptyMessage =
    trimmedSearchQuery === ""
      ? "No places match the selected filters."
      : `No places match “${trimmedSearchQuery}”${
          someFilterIsActive ? " in the selected filters" : ""
        }.`;
  const searchHasText = searchQuery !== "";
  const noPlacesMatch = places.length === 0;

  // Same as the search box's ✕: empty the text and put focus back in the input. Only one of
  // the two search boxes is visible, and focusing a hidden input does nothing.
  const clearSearchAndMoveFocus = () => {
    onSearchQueryChange("");
    searchInputRef.current?.focus();
    headerSearchInputRef.current?.focus();
  };

  return (
    <section className="sidebar" aria-labelledby={titleId}>
      <div className="sidebar__intro">
        <h2 id={titleId} className="sidebar__title">
          Find your frequency.
        </h2>
        <p className="sidebar__subtitle">The city is your record collection</p>
      </div>

      <div className="sidebar__search">
        <SearchBox
          query={searchQuery}
          onQueryChange={onSearchQueryChange}
          inputRef={searchInputRef}
        />
        {/* tabIndex -1: not a Tab stop, but focusable from code (after Clear filters). */}
        <div
          ref={filtersRef}
          className="sidebar__filters"
          role="group"
          aria-label="Filters"
          tabIndex={-1}
        >
          {filterDropdowns}
          {decadeRangeSlider}
          {/* More filters go here (later steps). */}
        </div>
      </div>

      {placeCountRow}

      {noPlacesMatch ? (
        <div className="sidebar__empty-state">
          <p className="sidebar__empty-message">{emptyMessage}</p>
          {(searchHasText || someFilterIsActive) && (
            <div className="sidebar__empty-actions">
              {searchHasText && (
                <button
                  type="button"
                  className="sidebar__action-button"
                  onClick={clearSearchAndMoveFocus}
                >
                  Clear search
                </button>
              )}
              {someFilterIsActive && (
                <button type="button" className="sidebar__action-button" onClick={onClearFilters}>
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <PlaceList
          places={places}
          selectedPlaceId={selectedPlaceId}
          onSelectPlace={onSelectPlace}
        />
      )}
    </section>
  );
}

export default Sidebar;
