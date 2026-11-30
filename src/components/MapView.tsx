import { useEffect, useMemo, useRef, useState } from "react";
import {
  MapLibreMap,
  NavigationControl,
  Popup,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
// "?url" tells Vite: don't run this file, just give me its URL. Vite serves it as-is in
// dev and copies it into dist/assets (with a hashed name) in production builds.
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { placesToGeoJson } from "../lib/placesToGeoJson";
import { CATEGORY_COLORS, PIN_OUTLINE_COLOR } from "../theme";
import { CATEGORY_LABELS, PLACE_CATEGORIES, type Place } from "../types/place";

// MapLibre does its heavy lifting (parsing map tiles) in a Web Worker, a separate script
// running in the background. By default it guesses the worker's URL as "next to my own
// file", which is wrong once Vite has bundled MapLibre, so we tell it the real URL.
// This must run before the first map is created; module top level guarantees that.
setWorkerUrl(maplibreWorkerUrl);

// Free vector map style from OpenFreeMap (no API key needed).
const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

// Greenwich Village, roughly Washington Square Park.
// MapLibre always takes coordinates as [longitude, latitude].
const GREENWICH_VILLAGE_CENTER: [number, number] = [-73.995, 40.73];
const INITIAL_ZOOM = 15;

// Names we give our source (the data) and layer (how the data is drawn).
const PLACES_SOURCE_ID = "places";
const PLACES_LAYER_ID = "places-circles";

// Used only if a feature somehow has a category with no color.
const FALLBACK_PIN_COLOR = "#888888";

// The category list split into its first item and the rest (used by the color expression).
const [firstCategory, ...otherCategories] = PLACE_CATEGORIES;

interface MapViewProps {
  places: Place[];
}

// Builds the popup contents as real DOM elements. Using textContent (instead of
// an HTML string) means text from the data can never be run as HTML.
function createPopupContent(place: Place): HTMLElement {
  const container = document.createElement("div");

  const nameElement = document.createElement("strong");
  nameElement.textContent = place.name;

  const categoryElement = document.createElement("div");
  categoryElement.textContent = CATEGORY_LABELS[place.category];

  container.append(nameElement, categoryElement);
  return container;
}

function MapView({ places }: MapViewProps) {
  // The <div> MapLibre draws the map into.
  const mapContainerRef = useRef<HTMLDivElement>(null);
  // The map, stored in state (not a ref) and only set once it has finished loading.
  // Changing state re-renders, so the effects below re-run as soon as the map is ready.
  const [map, setMap] = useState<MapLibreMap | null>(null);

  // Quick lookup from a clicked feature's id back to the full place.
  const placesById = useMemo(() => new Map(places.map((place) => [place.id, place])), [places]);

  // Effect 1: create the map once, add the empty source and the pin layer when it loads,
  // and destroy everything when the component unmounts.
  useEffect(() => {
    const mapContainer = mapContainerRef.current;
    if (!mapContainer) return;

    const mapInstance = new MapLibreMap({
      container: mapContainer,
      style: MAP_STYLE_URL,
      center: GREENWICH_VILLAGE_CENTER,
      zoom: INITIAL_ZOOM,
      // The attribution control is on by default; it shows the map data credits.
    });
    mapInstance.addControl(new NavigationControl(), "top-right");

    // Sources and layers can only be added once the style has loaded.
    const loadSubscription = mapInstance.on("load", () => {
      mapInstance.addSource(PLACES_SOURCE_ID, {
        type: "geojson",
        // Start empty; Effect 2 fills in the real places.
        data: placesToGeoJson([]),
      });

      mapInstance.addLayer({
        id: PLACES_LAYER_ID,
        type: "circle",
        source: PLACES_SOURCE_ID,
        paint: {
          // Pick a color by reading each feature's "category" property:
          // ["match", input, "album_location", "#A0329B", "venue", "#D9412B", ..., fallback]
          // MapLibre's types require at least one category/color pair to be written out,
          // so the first pair is explicit and the rest are spread in after it.
          "circle-color": [
            "match",
            ["get", "category"],
            firstCategory,
            CATEGORY_COLORS[firstCategory],
            ...otherCategories.flatMap((category) => [category, CATEGORY_COLORS[category]]),
            FALLBACK_PIN_COLOR,
          ],
          // Smaller pins when zoomed out, bigger when zoomed in.
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 11, 4, 15, 7, 18, 10],
          "circle-stroke-color": PIN_OUTLINE_COLOR,
          "circle-stroke-width": 2,
        },
      });

      setMap(mapInstance);
    });

    return () => {
      // Stop listening first, so a "load" that fires late can't touch a removed map.
      loadSubscription.unsubscribe();
      // Frees the WebGL context, event listeners and DOM the map created.
      // In development, StrictMode mounts, unmounts and re-mounts once,
      // so this cleanup is what prevents two maps from existing.
      mapInstance.remove();
      setMap(null);
    };
  }, []);

  // Effect 2: whenever places change, swap the source's data. The layer stays as it is
  // and simply redraws, which is much cheaper than removing and re-adding it.
  useEffect(() => {
    if (!map) return;
    map.getSource<GeoJSONSource>(PLACES_SOURCE_ID)?.setData(placesToGeoJson(places));
  }, [map, places]);

  // Effect 3: clicking a pin opens a popup; hovering a pin shows a pointer cursor.
  useEffect(() => {
    if (!map) return;

    // One popup, reused for every click, so we never stack up popups.
    const popup = new Popup({ offset: 12 });

    const showPopupForClickedPin = (event: MapLayerMouseEvent) => {
      const clickedPlaceId = event.features?.[0]?.properties?.id;
      if (typeof clickedPlaceId !== "string") return;

      const clickedPlace = placesById.get(clickedPlaceId);
      if (!clickedPlace) return;

      popup
        .setLngLat([clickedPlace.longitude, clickedPlace.latitude])
        .setDOMContent(createPopupContent(clickedPlace))
        .addTo(map);
    };
    const showPointerCursor = () => {
      map.getCanvas().style.cursor = "pointer";
    };
    const resetCursor = () => {
      map.getCanvas().style.cursor = "";
    };

    // Each map.on(...) returns a subscription we can cancel later.
    const subscriptions = [
      map.on("click", PLACES_LAYER_ID, showPopupForClickedPin),
      map.on("mouseenter", PLACES_LAYER_ID, showPointerCursor),
      map.on("mouseleave", PLACES_LAYER_ID, resetCursor),
    ];

    return () => {
      for (const subscription of subscriptions) {
        subscription.unsubscribe();
      }
      popup.remove();
      resetCursor();
    };
  }, [map, placesById]);

  return <div ref={mapContainerRef} style={{ height: "100%", width: "100%" }} />;
}

export default MapView;
