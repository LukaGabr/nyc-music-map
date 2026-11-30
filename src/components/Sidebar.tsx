import { useId } from "react";
import { formatPlaceCount } from "../lib/placeFormatting";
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
}

function Sidebar({
  places,
  selectedPlaceId,
  onSelectPlace,
  searchQuery,
  onSearchQueryChange,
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
        <SearchBox query={searchQuery} onQueryChange={onSearchQueryChange} />
        {/* Filters go here (next step). */}
      </div>

      {/* aria-live: screen readers announce the new count as the search changes it. */}
      <p className="sidebar__count" aria-live="polite">
        {formatPlaceCount(places.length)}
      </p>

      {places.length > 0 ? (
        <PlaceList
          places={places}
          selectedPlaceId={selectedPlaceId}
          onSelectPlace={onSelectPlace}
        />
      ) : (
        <p className="sidebar__empty-message">No places match “{searchQuery.trim()}”.</p>
      )}
    </section>
  );
}

export default Sidebar;
