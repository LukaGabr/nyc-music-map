import { useEffect, useRef } from "react";
import { MapLibreMap, Marker, NavigationControl, Popup, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
// "?url" tells Vite: don't run this file, just give me its URL. Vite serves it as-is in
// dev and copies it into dist/assets (with a hashed name) in production builds.
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { CATEGORY_LABELS, type Place } from "../types/place";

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
  // The map instance, kept in a ref so the markers effect can use it
  // without causing re-renders.
  const mapRef = useRef<MapLibreMap | null>(null);

  // Effect 1: create the map once, and destroy it when the component unmounts.
  useEffect(() => {
    const mapContainer = mapContainerRef.current;
    if (!mapContainer) return;

    const map = new MapLibreMap({
      container: mapContainer,
      style: MAP_STYLE_URL,
      center: GREENWICH_VILLAGE_CENTER,
      zoom: INITIAL_ZOOM,
      // The attribution control is on by default; it shows the map data credits.
    });
    map.addControl(new NavigationControl(), "top-right");
    mapRef.current = map;

    return () => {
      // Frees the WebGL context, event listeners and DOM the map created.
      // In development, StrictMode mounts, unmounts and re-mounts once,
      // so this cleanup is what prevents two maps from existing.
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Effect 2: add one marker per place, and remove them when places change or on unmount.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const markers = places.map((place) =>
      new Marker()
        .setLngLat([place.longitude, place.latitude])
        .setPopup(new Popup({ offset: 25 }).setDOMContent(createPopupContent(place)))
        .addTo(map),
    );

    return () => {
      for (const marker of markers) {
        marker.remove();
      }
    };
  }, [places]);

  return <div ref={mapContainerRef} style={{ height: "100%", width: "100%" }} />;
}

export default MapView;
