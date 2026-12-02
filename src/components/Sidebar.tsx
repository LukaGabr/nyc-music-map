import { useId } from "react";
import { formatPlaceCount } from "../lib/placeFormatting";
import {
  DECADES,
  type Decade,
  type Genre,
  type Neighborhood,
  type Place,
  type PlaceCategory,
} from "../types/place";
import CategoryFilter from "./CategoryFilter";
import DecadeRangeSlider from "./DecadeRangeSlider";
import GenreFilter from "./GenreFilter";
import NeighborhoodFilter from "./NeighborhoodFilter";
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
  selectedNeighborhoods: Neighborhood[];
  onSelectedNeighborhoodsChange: (selectedNeighborhoods: Neighborhood[]) => void;
  startDecade: Decade;
  endDecade: Decade;
  onDecadeRangeChange: (startDecade: Decade, endDecade: Decade) => void;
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
  selectedNeighborhoods,
  onSelectedNeighborhoodsChange,
  startDecade,
  endDecade,
  onDecadeRangeChange,
}: SidebarProps) {
  const titleId = useId();

  // The empty message names what's hiding the places: the search text, the filters,
  // or both. (Without this, a filter with no matches would read: No places match "".)
  const trimmedSearchQuery = searchQuery.trim();
  // The decade range only filters when it's narrower than the full span of DECADES.
  const decadeRangeIsActive =
    startDecade !== DECADES[0] || endDecade !== DECADES[DECADES.length - 1];
  const someFilterIsActive =
    selectedCategories.length > 0 ||
    selectedGenres.length > 0 ||
    selectedNeighborhoods.length > 0 ||
    decadeRangeIsActive;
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
        <NeighborhoodFilter
          selectedNeighborhoods={selectedNeighborhoods}
          onSelectedNeighborhoodsChange={onSelectedNeighborhoodsChange}
        />
        <DecadeRangeSlider
          startDecade={startDecade}
          endDecade={endDecade}
          onDecadeRangeChange={onDecadeRangeChange}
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
