import { useId } from "react";
import { formatPlaceCount } from "../lib/placeFormatting";
import type { Genre, Place, PlaceCategory } from "../types/place";
import CategoryFilter from "./CategoryFilter";
import GenreFilter from "./GenreFilter";
import PlaceList from "./PlaceList";
import SearchBox from "./SearchBox";
import "./Sidebar.css";

interface SidebarProps {
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
  searchQuery: string;
  onSearchQueryChange: (searchQuery: string) => void;
  selectedCategories: PlaceCategory[];
  onSelectedCategoriesChange: (selectedCategories: PlaceCategory[]) => void;
  selectedGenres: Genre[];
  onSelectedGenresChange: (selectedGenres: Genre[]) => void;
}

function Sidebar({
  places,
  selectedPlaceId,
  onSelectPlace,
  searchQuery,
  onSearchQueryChange,
  selectedCategories,
  onSelectedCategoriesChange,
  selectedGenres,
  onSelectedGenresChange,
}: SidebarProps) {
  const titleId = useId();

  // The empty message names what's hiding the places: the search text, the filters,
  // or both. (Without this, a filter with no matches would read: No places match "".)
  const trimmedSearchQuery = searchQuery.trim();
  const someFilterIsActive = selectedCategories.length > 0 || selectedGenres.length > 0;
  const emptyMessage =
    trimmedSearchQuery === ""
      ? "No places match the selected filters."
      : `No places match “${trimmedSearchQuery}”${
          someFilterIsActive ? " in the selected filters" : ""
        }.`;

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
        <CategoryFilter
          selectedCategories={selectedCategories}
          onSelectedCategoriesChange={onSelectedCategoriesChange}
        />
        <GenreFilter
          selectedGenres={selectedGenres}
          onSelectedGenresChange={onSelectedGenresChange}
        />
        {/* More filters go here (later steps). */}
      </div>

      {/* aria-live: screen readers announce the new count as the search or filters change it. */}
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
        <p className="sidebar__empty-message">{emptyMessage}</p>
      )}
    </section>
  );
}

export default Sidebar;
