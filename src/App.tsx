import { useState } from "react";
import MapView from "./components/MapView";
import PlaceCard from "./components/PlaceCard";
import { places } from "./data/places";
import type { CoveredArea } from "./lib/coveredArea";

// The card's latest measurement, tagged with the place it was measured for.
interface PlaceCardCoverage {
  placeId: string;
  coveredArea: CoveredArea;
}

function App() {
  // "Lifting state up": the selection lives here, in the closest common parent of the
  // map (which changes it) and the card (which shows it). Only the id is stored;
  // the place itself is looked up from the data, so the two can never disagree.
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const selectedPlace = places.find((place) => place.id === selectedPlaceId);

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

  return (
    <>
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
    </>
  );
}

export default App;
