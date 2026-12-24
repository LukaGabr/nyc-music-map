import { useId, type ReactNode, type Ref, type RefObject } from "react";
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
  searchInputRef: RefObject<HTMLInputElement | null>;
  filterDropdowns: ReactNode;
  decadeRangeSlider: ReactNode;
  placeCountRow: ReactNode;
  // The group around the filters, so "Clear filters" can move the focus here.
  filtersRef: Ref<HTMLDivElement>;
  // Shown instead of the list when there are no places.
  noPlacesMessage: ReactNode;
}

function Sidebar({
  places,
  selectedPlaceId,
  onSelectPlace,
  searchQuery,
  onSearchQueryChange,
  searchInputRef,
  filterDropdowns,
  decadeRangeSlider,
  placeCountRow,
  filtersRef,
  noPlacesMessage,
}: SidebarProps) {
  const titleId = useId();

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

      {places.length === 0 ? (
        noPlacesMessage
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
