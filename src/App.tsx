import { useMemo, useState } from "react";
import MapView from "./components/MapView";
import PlaceCard from "./components/PlaceCard";
import Sidebar from "./components/Sidebar";
import SiteHeader, { type MobileView } from "./components/SiteHeader";
import { places } from "./data/places";
import type { CoveredArea } from "./lib/coveredArea";
import { filterByCategory } from "./lib/filterByCategory";
import { searchPlaces } from "./lib/searchPlaces";
import { findSelectedPlace } from "./lib/selection";
import type { PlaceCategory } from "./types/place";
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

  // The search text and the selected categories, and the places that match both, in two
  // chained steps. Changing the categories re-runs only the second step; changing the
  // search re-runs both (the second on the new search results). Neither re-runs when
  // something unrelated, like selecting a place, renders App, so the list and the map
  // get the same array object back and don't redo work.
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<PlaceCategory[]>([]);
  const searchedPlaces = useMemo(() => searchPlaces(places, searchQuery), [searchQuery]);
  const filteredPlaces = useMemo(
    () => filterByCategory(searchedPlaces, selectedCategories),
    [searchedPlaces, selectedCategories],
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

  // Changing the search also drops a selection the new results hide. Done here, in the
  // event handler that causes it, not in a useEffect: the state is right in the same
  // render, with no extra render. Without this, clearing the search would bring the old
  // selection back, and the card would pop open and pull focus out of the search box.
  const changeSearchQuery = (nextSearchQuery: string) => {
    setSearchQuery(nextSearchQuery);
    // Check against both filters, since the categories still apply to the new results.
    const nextFilteredPlaces = filterByCategory(
      searchPlaces(places, nextSearchQuery),
      selectedCategories,
    );
    if (findSelectedPlace(nextFilteredPlaces, selectedPlaceId) === undefined) {
      setSelectedPlaceId(null);
    }
  };

  // Same idea for categories: if the new selection hides the selected place, clear it
  // here in the event handler, so the card closes now and doesn't reappear later.
  const changeSelectedCategories = (nextSelectedCategories: PlaceCategory[]) => {
    setSelectedCategories(nextSelectedCategories);
    const nextFilteredPlaces = filterByCategory(searchedPlaces, nextSelectedCategories);
    if (findSelectedPlace(nextFilteredPlaces, selectedPlaceId) === undefined) {
      setSelectedPlaceId(null);
    }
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
