import { useState } from "react";
import MapView from "./components/MapView";
import PlaceCard from "./components/PlaceCard";
import Sidebar from "./components/Sidebar";
import SiteHeader, { type MobileView } from "./components/SiteHeader";
import { places } from "./data/places";
import type { CoveredArea } from "./lib/coveredArea";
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
  const selectedPlace = places.find((place) => place.id === selectedPlaceId);

  // Which panel a phone shows. Ignored on desktop, where both are always visible.
  const [mobileView, setMobileView] = useState<MobileView>("map");

  // How much of the map the card covers, as measured by the card itself.
  const [placeCardCoverage, setPlaceCardCoverage] = useState<PlaceCardCoverage | null>(null);

  // Only pass the measurement on if it belongs to the place that's selected right now.
  // When switching pins, the map would otherwise briefly see the previous card's size
  // and might move the map twice (once with the old size, once with the new one).
  const mapCoveredArea =
    placeCardCoverage !== null && placeCardCoverage.placeId === selectedPlaceId
      ? placeCardCoverage.coveredArea
      : null;

  const closePlaceCard = () => setSelectedPlaceId(null);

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
          places={places}
          selectedPlaceId={selectedPlaceId}
          onSelectPlace={selectPlaceFromList}
        />

        <section className="map-area" aria-label="Map">
          {/* A state setter never changes between renders, so it's a stable callback. */}
          <MapView
            places={places}
            selectedPlaceId={selectedPlaceId}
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
