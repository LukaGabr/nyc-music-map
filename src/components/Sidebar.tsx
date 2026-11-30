import { useId } from "react";
import { formatPlaceCount } from "../lib/placeFormatting";
import type { Place } from "../types/place";
import PlaceList from "./PlaceList";
import "./Sidebar.css";

interface SidebarProps {
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
}

function Sidebar({ places, selectedPlaceId, onSelectPlace }: SidebarProps) {
  const titleId = useId();

  return (
    <section className="sidebar" aria-labelledby={titleId}>
      <div className="sidebar__intro">
        <h2 id={titleId} className="sidebar__title">
          Find your frequency.
        </h2>
        <p className="sidebar__subtitle">The city is your record collection</p>
      </div>

      {/* Search box and filters go here (next steps). */}

      {/* aria-live: once filters exist, screen readers will hear the new count when it
          changes. It does nothing while the count is static. */}
      <p className="sidebar__count" aria-live="polite">
        {formatPlaceCount(places.length)}
      </p>

      <PlaceList places={places} selectedPlaceId={selectedPlaceId} onSelectPlace={onSelectPlace} />
    </section>
  );
}

export default Sidebar;
