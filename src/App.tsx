import { useState } from "react";
import MapView from "./components/MapView";
import PlaceCard from "./components/PlaceCard";
import { places } from "./data/places";

function App() {
  // "Lifting state up": the selection lives here, in the closest common parent of the
  // map (which changes it) and the card (which shows it). Only the id is stored;
  // the place itself is looked up from the data, so the two can never disagree.
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const selectedPlace = places.find((place) => place.id === selectedPlaceId);

  const closePlaceCard = () => setSelectedPlaceId(null);

  return (
    <>
      {/* A state setter never changes between renders, so it's a stable callback. */}
      <MapView
        places={places}
        selectedPlaceId={selectedPlaceId}
        onSelectPlace={setSelectedPlaceId}
      />
      {/* key: a different place gives a fresh card, so focus moves into it again
          and its scroll position starts at the top. */}
      {selectedPlace && (
        <PlaceCard key={selectedPlace.id} place={selectedPlace} onClose={closePlaceCard} />
      )}
    </>
  );
}

export default App;
