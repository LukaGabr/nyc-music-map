import { useMemo, useRef, useState } from "react";
import CategoryFilter from "./components/CategoryFilter";
import DecadeRangeSlider from "./components/DecadeRangeSlider";
import FilterPanel from "./components/FilterPanel";
import GenreFilter from "./components/GenreFilter";
import MapLegend from "./components/MapLegend";
import MapView from "./components/MapView";
import NeighborhoodFilter from "./components/NeighborhoodFilter";
import NoPlacesMessage from "./components/NoPlacesMessage";
import PlaceCard from "./components/PlaceCard";
import PlaceStrip from "./components/PlaceStrip";
import SearchBox from "./components/SearchBox";
import Sidebar from "./components/Sidebar";
import SiteHeader, { type MobileView } from "./components/SiteHeader";
import { places } from "./data/places";
import type { CoveredArea } from "./lib/coveredArea";
import { FIRST_DECADE, isDecadeRangeActive, LAST_DECADE } from "./lib/decadeRange";
import { filterPlaces, type PlaceFilters } from "./lib/filterPlaces";
import { formatPlaceCount } from "./lib/placeFormatting";
import { findSelectedPlace } from "./lib/selection";
import {
  type Decade,
  type Genre,
  type Neighborhood,
  type Place,
  type PlaceCategory,
} from "./types/place";
import "./App.css";

// The card's latest measurement, tagged with the place it was measured for.
interface PlaceCardCoverage {
  placeId: string;
  coveredArea: CoveredArea;
}

function App() {
  // "Lifting state up": the selection lives here, in the closest common parent of the
  // map and the list (which change it) and the card (which shows it). Only the id is
  // stored; the place itself is looked up from the data, so the two can never disagree.
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);

  // The search text, selected categories, selected genres, selected neighborhoods and
  // decade range.
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<PlaceCategory[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<Genre[]>([]);
  const [selectedNeighborhoods, setSelectedNeighborhoods] = useState<Neighborhood[]>([]);
  const [startDecade, setStartDecade] = useState<Decade>(FIRST_DECADE);
  const [endDecade, setEndDecade] = useState<Decade>(LAST_DECADE);

  // The filters as they are right now, in one object. useMemo keeps it the same object
  // until one of the six values changes, so it's safe to use as a dependency below.
  // Each change handler also copies it and replaces only the filter it changes, to check
  // the next results before React re-renders.
  const currentFilters = useMemo<PlaceFilters>(
    () => ({
      searchQuery,
      selectedCategories,
      selectedGenres,
      selectedNeighborhoods,
      startDecade,
      endDecade,
    }),
    [
      searchQuery,
      selectedCategories,
      selectedGenres,
      selectedNeighborhoods,
      startDecade,
      endDecade,
    ],
  );

  // The places that pass every filter. Re-runs only when a filter changes, not when
  // something unrelated (like selecting a place) renders App, so the list and the map
  // get the same array object back and don't redo work.
  const filteredPlaces = useMemo(() => filterPlaces(places, currentFilters), [currentFilters]);

  const someFilterIsActive =
    selectedCategories.length > 0 ||
    selectedGenres.length > 0 ||
    selectedNeighborhoods.length > 0 ||
    isDecadeRangeActive(startDecade, endDecade);

  // Derived, not stored: a place only counts as selected while it is in the results.
  // The map, the list and the card all use these, so they can never disagree.
  const selectedPlace = findSelectedPlace(filteredPlaces, selectedPlaceId);
  const visibleSelectedPlaceId = selectedPlace?.id ?? null;

  // Which panel shows on all but big screens. Ignored on big screens, which always show the map.
  const [mobileView, setMobileView] = useState<MobileView>("map");

  // How much of the map the card covers, as measured by the card itself.
  const [placeCardCoverage, setPlaceCardCoverage] = useState<PlaceCardCoverage | null>(null);

  // The map legend, so MapView can fade it out while the map credits cover it.
  const mapLegendRef = useRef<HTMLUListElement>(null);

  // Both search inputs, so "Clear search" can put the cursor in the visible one.
  const sidebarSearchInputRef = useRef<HTMLInputElement>(null);
  const headerSearchInputRef = useRef<HTMLInputElement>(null);

  // Both sets of filters, so "Clear filters" can move the focus to the visible one.
  const sidebarFiltersRef = useRef<HTMLDivElement>(null);
  const filterPanelDropdownsRef = useRef<HTMLDivElement>(null);

  // Only pass the measurement on if it belongs to the place that's selected right now.
  // When switching pins, the map would otherwise briefly see the previous card's size
  // and might move the map twice (once with the old size, once with the new one).
  const mapCoveredArea =
    placeCardCoverage !== null && placeCardCoverage.placeId === visibleSelectedPlaceId
      ? placeCardCoverage.coveredArea
      : null;

  const closePlaceCard = () => setSelectedPlaceId(null);

  // Changing the search or a filter also drops a selection the new results hide. Done
  // in the event handlers that cause it, not in a useEffect: the state is right in the
  // same render, with no extra render. Without this, clearing the search or a filter
  // would bring the old selection back, and the card would pop open and pull focus away.
  const clearSelectionIfHidden = (nextFilteredPlaces: Place[]) => {
    if (findSelectedPlace(nextFilteredPlaces, selectedPlaceId) === undefined) {
      setSelectedPlaceId(null);
    }
  };

  // Each handler checks the next results with every filter: "{ ...currentFilters, X }"
  // copies the current filters and swaps in the one new value, so each handler only
  // names the filter it changes.
  const changeSearchQuery = (nextSearchQuery: string) => {
    setSearchQuery(nextSearchQuery);
    clearSelectionIfHidden(
      filterPlaces(places, { ...currentFilters, searchQuery: nextSearchQuery }),
    );
  };

  // Same as the search box's ✕: empty the text and put the focus back in the input. Focusing
  // the hidden input does nothing.
  const clearSearch = () => {
    changeSearchQuery("");
    sidebarSearchInputRef.current?.focus();
    headerSearchInputRef.current?.focus();
  };

  const changeSelectedCategories = (nextSelectedCategories: PlaceCategory[]) => {
    setSelectedCategories(nextSelectedCategories);
    clearSelectionIfHidden(
      filterPlaces(places, { ...currentFilters, selectedCategories: nextSelectedCategories }),
    );
  };

  const changeSelectedGenres = (nextSelectedGenres: Genre[]) => {
    setSelectedGenres(nextSelectedGenres);
    clearSelectionIfHidden(
      filterPlaces(places, { ...currentFilters, selectedGenres: nextSelectedGenres }),
    );
  };

  // Both ends change together (one dot moved), so both are set in the same handler.
  // React batches the two updates into a single re-render.
  const changeDecadeRange = (nextStartDecade: Decade, nextEndDecade: Decade) => {
    setStartDecade(nextStartDecade);
    setEndDecade(nextEndDecade);
    clearSelectionIfHidden(
      filterPlaces(places, {
        ...currentFilters,
        startDecade: nextStartDecade,
        endDecade: nextEndDecade,
      }),
    );
  };

  const changeSelectedNeighborhoods = (nextSelectedNeighborhoods: Neighborhood[]) => {
    setSelectedNeighborhoods(nextSelectedNeighborhoods);
    clearSelectionIfHidden(
      filterPlaces(places, { ...currentFilters, selectedNeighborhoods: nextSelectedNeighborhoods }),
    );
  };

  // Resets every filter, but not the search text (the search box has its own ✕).
  // No clearSelectionIfHidden: clearing filters only brings places back, it can never
  // hide the selected one, so an open card stays open.
  // The button the user pressed disappears once the filters are clear, so focus goes to
  // the filters: the next Tab lands on the first one. Focusing the hidden set does nothing.
  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedGenres([]);
    setSelectedNeighborhoods([]);
    setStartDecade(FIRST_DECADE);
    setEndDecade(LAST_DECADE);
    sidebarFiltersRef.current?.focus();
    filterPanelDropdownsRef.current?.focus();
  };

  // Choosing a place in the list or the strip also switches a phone to the map, so the card
  // and the glide to the pin are visible. On desktop the map is always visible; no effect there.
  const selectPlaceFromList = (placeId: string) => {
    setSelectedPlaceId(placeId);
    setMobileView("map");
  };

  // These four are shown twice: over and under the map (big screens) and in the sidebar (all
  // other screens). Each pair shares the values above; CSS hides whichever isn't used.
  const filterDropdowns = (
    <>
      <CategoryFilter
        selectedCategories={selectedCategories}
        onSelectedCategoriesChange={changeSelectedCategories}
      />
      <GenreFilter selectedGenres={selectedGenres} onSelectedGenresChange={changeSelectedGenres} />
      <NeighborhoodFilter
        selectedNeighborhoods={selectedNeighborhoods}
        onSelectedNeighborhoodsChange={changeSelectedNeighborhoods}
      />
    </>
  );
  const decadeRangeSlider = (
    <DecadeRangeSlider
      startDecade={startDecade}
      endDecade={endDecade}
      onDecadeRangeChange={changeDecadeRange}
    />
  );
  const placeCountRow = (
    <div className="place-count-row">
      {/* aria-live: screen readers announce the new count as the search or filters change it
          (only the visible one: a hidden one is never announced). */}
      <p className="place-count-row__count" aria-live="polite">
        {formatPlaceCount(filteredPlaces.length)}
      </p>
      {/* Hidden while nothing matches: the empty message offers its own Clear filters. */}
      {someFilterIsActive && filteredPlaces.length > 0 && (
        <button type="button" className="place-count-row__clear-button" onClick={clearAllFilters}>
          Clear filters
        </button>
      )}
    </div>
  );
  const noPlacesMessage = (
    <NoPlacesMessage
      searchQuery={searchQuery}
      someFilterIsActive={someFilterIsActive}
      onClearSearch={clearSearch}
      onClearFilters={clearAllFilters}
    />
  );

  return (
    <div className="app-layout" data-mobile-view={mobileView}>
      <SiteHeader mobileView={mobileView} onMobileViewChange={setMobileView}>
        {/* Big screens only. The sidebar has one for all other screens, with the same text;
            CSS hides whichever isn't used (see SiteHeader.css and App.css). */}
        <SearchBox
          query={searchQuery}
          onQueryChange={changeSearchQuery}
          inputRef={headerSearchInputRef}
        />
      </SiteHeader>

      <main className="app-layout__main">
        <Sidebar
          places={filteredPlaces}
          selectedPlaceId={visibleSelectedPlaceId}
          onSelectPlace={selectPlaceFromList}
          searchQuery={searchQuery}
          onSearchQueryChange={changeSearchQuery}
          searchInputRef={sidebarSearchInputRef}
          filterDropdowns={filterDropdowns}
          decadeRangeSlider={decadeRangeSlider}
          placeCountRow={placeCountRow}
          filtersRef={sidebarFiltersRef}
          noPlacesMessage={noPlacesMessage}
        />

        <section className="map-area" aria-label="Map">
          <FilterPanel dropdownsRef={filterPanelDropdownsRef}>{filterDropdowns}</FilterPanel>
          {/* A state setter never changes between renders, so it's a stable callback. */}
          <MapView
            places={filteredPlaces}
            selectedPlaceId={visibleSelectedPlaceId}
            onSelectPlace={setSelectedPlaceId}
            coveredArea={mapCoveredArea}
            selectedNeighborhoods={selectedNeighborhoods}
            legendRef={mapLegendRef}
          />
          <MapLegend ref={mapLegendRef} />
          {/* key: a different place gives a fresh card, so focus moves into it again
              and its scroll position starts at the top. */}
          {selectedPlace && (
            <PlaceCard
              key={selectedPlace.id}
              place={selectedPlace}
              onClose={closePlaceCard}
              onCoveredAreaChange={(coveredArea) =>
                setPlaceCardCoverage(
                  coveredArea === null ? null : { placeId: selectedPlace.id, coveredArea },
                )
              }
            />
          )}
        </section>

        <div className="decade-bar">
          {decadeRangeSlider}
          {placeCountRow}
        </div>

        <PlaceStrip
          places={filteredPlaces}
          selectedPlaceId={visibleSelectedPlaceId}
          onSelectPlace={selectPlaceFromList}
          noPlacesMessage={noPlacesMessage}
        />
      </main>
    </div>
  );
}

export default App;
