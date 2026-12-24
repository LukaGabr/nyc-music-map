import { useId, useRef, type ReactNode, type RefObject } from "react";
import { isDecadeRangeActive } from "../lib/decadeRange";
import { formatPlaceCount } from "../lib/placeFormatting";
import {
  type Decade,
  type Genre,
  type Neighborhood,
  type Place,
  type PlaceCategory,
} from "../types/place";
import DecadeRangeSlider from "./DecadeRangeSlider";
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
  filterPanelDropdownsRef: RefObject<HTMLDivElement | null>;
  selectedCategories: PlaceCategory[];
  selectedGenres: Genre[];
  selectedNeighborhoods: Neighborhood[];
  startDecade: Decade;
  endDecade: Decade;
  onDecadeRangeChange: (startDecade: Decade, endDecade: Decade) => void;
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
  filterPanelDropdownsRef,
  selectedCategories,
  selectedGenres,
  selectedNeighborhoods,
  startDecade,
  endDecade,
  onDecadeRangeChange,
  onClearFilters,
}: SidebarProps) {
  const titleId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const filtersGroupRef = useRef<HTMLDivElement>(null);

  // The empty message names what's hiding the places: the search text, the filters,
  // or both. (Without this, a filter with no matches would read: No places match "".)
  const trimmedSearchQuery = searchQuery.trim();
  const someFilterIsActive =
    selectedCategories.length > 0 ||
    selectedGenres.length > 0 ||
    selectedNeighborhoods.length > 0 ||
    isDecadeRangeActive(startDecade, endDecade);
  const emptyMessage =
    trimmedSearchQuery === ""
      ? "No places match the selected filters."
      : `No places match “${trimmedSearchQuery}”${
          someFilterIsActive ? " in the selected filters" : ""
        }.`;
  const searchHasText = searchQuery !== "";
  const noPlacesMatch = places.length === 0;

  // The button the user pressed disappears once the filters are clear, so focus goes to
  // the filters group: the next Tab lands on the first filter. The filter panel comes last,
  // so it wins when visible; focusing it while hidden does nothing.
  const clearFiltersAndMoveFocus = () => {
    onClearFilters();
    filtersGroupRef.current?.focus();
    filterPanelDropdownsRef.current?.focus();
  };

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
          ref={filtersGroupRef}
          className="sidebar__filters"
          role="group"
          aria-label="Filters"
          tabIndex={-1}
        >
          {filterDropdowns}
          <DecadeRangeSlider
            startDecade={startDecade}
            endDecade={endDecade}
            onDecadeRangeChange={onDecadeRangeChange}
          />
          {/* More filters go here (later steps). */}
        </div>
      </div>

      <div className="sidebar__count-row">
        {/* aria-live: screen readers announce the new count as the search or filters change it. */}
        <p className="sidebar__count" aria-live="polite">
          {formatPlaceCount(places.length)}
        </p>
        {/* Hidden while nothing matches: the empty state below offers its own Clear filters. */}
        {someFilterIsActive && !noPlacesMatch && (
          <button type="button" className="sidebar__text-button" onClick={clearFiltersAndMoveFocus}>
            Clear filters
          </button>
        )}
      </div>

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
                <button
                  type="button"
                  className="sidebar__action-button"
                  onClick={clearFiltersAndMoveFocus}
                >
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
