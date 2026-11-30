import { useMemo, useState } from "react";
import MapView from "./components/MapView";
import PlaceCard from "./components/PlaceCard";
import Sidebar from "./components/Sidebar";
import SiteHeader, { type MobileView } from "./components/SiteHeader";
import { places } from "./data/places";
import type { CoveredArea } from "./lib/coveredArea";
import { filterByCategory } from "./lib/filterByCategory";
import { filterByDecadeRange } from "./lib/filterByDecadeRange";
import { filterByValues } from "./lib/filterByValues";
import { searchPlaces } from "./lib/searchPlaces";
import { findSelectedPlace } from "./lib/selection";
import { DECADES, type Decade, type Genre, type Place, type PlaceCategory } from "./types/place";
import "./App.css";

// The card's latest measurement, tagged with the place it was measured for.
interface PlaceCardCoverage {
  placeId: string;
  coveredArea: CoveredArea;
}

// How the genre filter reads a place's genres. Defined once, outside the component,
// so it's the same function on every render and never needs to be a dependency.
const getPlaceGenres = (place: Place) => place.genres;

// The full span of decades: where the decade slider starts, and what filterByDecadeRange
// treats as "no decade filter". Taken from the list, so adding a decade updates both.
const FIRST_DECADE = DECADES[0];
const LAST_DECADE = DECADES[DECADES.length - 1];

// All four filters in one go: search, then category, then genre, then decade range
// (AND across filters).
// Used by the change handlers to check the NEXT results before React re-renders.
// It only uses its arguments and module-level values (no state), so it lives here
// outside App rather than inside it.
function filterPlaces(
  searchQuery: string,
  selectedCategories: readonly PlaceCategory[],
  selectedGenres: readonly Genre[],
  startDecade: Decade,
  endDecade: Decade,
): Place[] {
  const searchedPlaces = searchPlaces(places, searchQuery);
  const categoryFilteredPlaces = filterByCategory(searchedPlaces, selectedCategories);
  const genreFilteredPlaces = filterByValues(
    categoryFilteredPlaces,
    selectedGenres,
    getPlaceGenres,
  );
  return filterByDecadeRange(genreFilteredPlaces, startDecade, endDecade);
}

function App() {
  // "Lifting state up": the selection lives here, in the closest common parent of the
  // map and the list (which change it) and the card (which shows it). Only the id is
  // stored; the place itself is looked up from the data, so the two can never disagree.
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);

  // The search text, selected categories, selected genres and decade range, and the
  // places that match all four, in four chained steps. Changing one filter re-runs only
  // its own step and the steps after it. None re-run when something unrelated, like
  // selecting a place, renders App, so the list and the map get the same array object
  // back and don't redo work.
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<PlaceCategory[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<Genre[]>([]);
  const [startDecade, setStartDecade] = useState<Decade>(FIRST_DECADE);
  const [endDecade, setEndDecade] = useState<Decade>(LAST_DECADE);
  const searchedPlaces = useMemo(() => searchPlaces(places, searchQuery), [searchQuery]);
  const categoryFilteredPlaces = useMemo(
    () => filterByCategory(searchedPlaces, selectedCategories),
    [searchedPlaces, selectedCategories],
  );
  const genreFilteredPlaces = useMemo(
    () => filterByValues(categoryFilteredPlaces, selectedGenres, getPlaceGenres),
    [categoryFilteredPlaces, selectedGenres],
  );
  const filteredPlaces = useMemo(
    () => filterByDecadeRange(genreFilteredPlaces, startDecade, endDecade),
    [genreFilteredPlaces, startDecade, endDecade],
  );

  // Derived, not stored: a place only counts as selected while it is in the results.
  // The map, the list and the card all use these, so they can never disagree.
  const selectedPlace = findSelectedPlace(filteredPlaces, selectedPlaceId);
  const visibleSelectedPlaceId = selectedPlace?.id ?? null;

  // Which panel a phone shows. Ignored on desktop, where both are always visible.
  const [mobileView, setMobileView] = useState<MobileView>("map");

  // How much of the map the card covers, as measured by the card itself.
  const [placeCardCoverage, setPlaceCardCoverage] = useState<PlaceCardCoverage | null>(null);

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

  // Each handler checks the next results with all four filters: the one that changed
  // gets its new value, the others keep their current ones.
  const changeSearchQuery = (nextSearchQuery: string) => {
    setSearchQuery(nextSearchQuery);
    clearSelectionIfHidden(
      filterPlaces(nextSearchQuery, selectedCategories, selectedGenres, startDecade, endDecade),
    );
  };

  const changeSelectedCategories = (nextSelectedCategories: PlaceCategory[]) => {
    setSelectedCategories(nextSelectedCategories);
    clearSelectionIfHidden(
      filterPlaces(searchQuery, nextSelectedCategories, selectedGenres, startDecade, endDecade),
    );
  };

  const changeSelectedGenres = (nextSelectedGenres: Genre[]) => {
    setSelectedGenres(nextSelectedGenres);
    clearSelectionIfHidden(
      filterPlaces(searchQuery, selectedCategories, nextSelectedGenres, startDecade, endDecade),
    );
  };

  // Both ends change together (one dot moved), so both are set in the same handler.
  // React batches the two updates into a single re-render.
  const changeDecadeRange = (nextStartDecade: Decade, nextEndDecade: Decade) => {
    setStartDecade(nextStartDecade);
    setEndDecade(nextEndDecade);
    clearSelectionIfHidden(
      filterPlaces(searchQuery, selectedCategories, selectedGenres, nextStartDecade, nextEndDecade),
    );
  };

  // Choosing a place in the list also switches a phone to the map, so the card and the
  // glide to the pin are visible. On desktop the map is always visible; no effect there.
  const selectPlaceFromList = (placeId: string) => {
    setSelectedPlaceId(placeId);
    setMobileView("map");
  };

  return (
    <div className="app-layout" data-mobile-view={mobileView}>
      <SiteHeader mobileView={mobileView} onMobileViewChange={setMobileView} />

      <main className="app-layout__main">
        <Sidebar
          places={filteredPlaces}
          selectedPlaceId={visibleSelectedPlaceId}
          onSelectPlace={selectPlaceFromList}
          searchQuery={searchQuery}
          onSearchQueryChange={changeSearchQuery}
          selectedCategories={selectedCategories}
          onSelectedCategoriesChange={changeSelectedCategories}
          selectedGenres={selectedGenres}
          onSelectedGenresChange={changeSelectedGenres}
          startDecade={startDecade}
          endDecade={endDecade}
          onDecadeRangeChange={changeDecadeRange}
        />

        <section className="map-area" aria-label="Map">
          {/* A state setter never changes between renders, so it's a stable callback. */}
          <MapView
            places={filteredPlaces}
            selectedPlaceId={visibleSelectedPlaceId}
            onSelectPlace={setSelectedPlaceId}
            coveredArea={mapCoveredArea}
          />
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
      </main>
    </div>
  );
}

export default App;
