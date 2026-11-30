import { useMemo, useState } from "react";
import MapView from "./components/MapView";
import PlaceCard from "./components/PlaceCard";
import Sidebar from "./components/Sidebar";
import SiteHeader, { type MobileView } from "./components/SiteHeader";
import { places } from "./data/places";
import type { CoveredArea } from "./lib/coveredArea";
import { filterByCategory } from "./lib/filterByCategory";
import { filterByValues } from "./lib/filterByValues";
import { searchPlaces } from "./lib/searchPlaces";
import { findSelectedPlace } from "./lib/selection";
import type { Genre, Place, PlaceCategory } from "./types/place";
import "./App.css";

// The card's latest measurement, tagged with the place it was measured for.
interface PlaceCardCoverage {
  placeId: string;
  coveredArea: CoveredArea;
}

// How the genre filter reads a place's genres. Defined once, outside the component,
// so it's the same function on every render and never needs to be a dependency.
const getPlaceGenres = (place: Place) => place.genres;

// All three filters in one go: search, then category, then genre (AND across filters).
// Used by the change handlers to check the NEXT results before React re-renders.
// It only uses its arguments and module-level values (no state), so it lives here
// outside App rather than inside it.
function filterPlaces(
  searchQuery: string,
  selectedCategories: readonly PlaceCategory[],
  selectedGenres: readonly Genre[],
): Place[] {
  const searchedPlaces = searchPlaces(places, searchQuery);
  const categoryFilteredPlaces = filterByCategory(searchedPlaces, selectedCategories);
  return filterByValues(categoryFilteredPlaces, selectedGenres, getPlaceGenres);
}

function App() {
  // "Lifting state up": the selection lives here, in the closest common parent of the
  // map and the list (which change it) and the card (which shows it). Only the id is
  // stored; the place itself is looked up from the data, so the two can never disagree.
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);

  // The search text, selected categories and selected genres, and the places that match
  // all three, in three chained steps. Changing one filter re-runs only its own step and
  // the steps after it. None re-run when something unrelated, like selecting a place,
  // renders App, so the list and the map get the same array object back and don't redo work.
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<PlaceCategory[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<Genre[]>([]);
  const searchedPlaces = useMemo(() => searchPlaces(places, searchQuery), [searchQuery]);
  const categoryFilteredPlaces = useMemo(
    () => filterByCategory(searchedPlaces, selectedCategories),
    [searchedPlaces, selectedCategories],
  );
  const filteredPlaces = useMemo(
    () => filterByValues(categoryFilteredPlaces, selectedGenres, getPlaceGenres),
    [categoryFilteredPlaces, selectedGenres],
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

  // Each handler checks the next results with all three filters: the one that changed
  // gets its new value, the other two keep their current ones.
  const changeSearchQuery = (nextSearchQuery: string) => {
    setSearchQuery(nextSearchQuery);
    clearSelectionIfHidden(filterPlaces(nextSearchQuery, selectedCategories, selectedGenres));
  };

  const changeSelectedCategories = (nextSelectedCategories: PlaceCategory[]) => {
    setSelectedCategories(nextSelectedCategories);
    clearSelectionIfHidden(filterPlaces(searchQuery, nextSelectedCategories, selectedGenres));
  };

  const changeSelectedGenres = (nextSelectedGenres: Genre[]) => {
    setSelectedGenres(nextSelectedGenres);
    clearSelectionIfHidden(filterPlaces(searchQuery, selectedCategories, nextSelectedGenres));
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
