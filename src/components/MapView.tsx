import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import {
  LngLat,
  LngLatBounds,
  MapLibreMap,
  setWorkerUrl,
  type AddLayerObject,
  type ExpressionSpecification,
  type FilterSpecification,
  type GeoJSONSource,
  type MapGeoJSONFeature,
  type MapMouseEvent,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
// Our restyle of MapLibre's zoom and compass buttons. Must come after MapLibre's CSS.
import "./MapView.css";
// "?url" tells Vite: don't run this file, just give me its URL. Vite serves it as-is in
// dev and copies it into dist/assets (with a hashed name) in production builds.
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { fetchCityOutlineShape } from "../data/cityOutline";
import { neighborhoodBoundaries } from "../data/neighborhoodBoundaries";
import { constrainCameraToCity } from "../lib/cityCameraConstraint";
import { offsetToVisibleAreaCenter, type CoveredArea } from "../lib/coveredArea";
import { doBoxesOverlap } from "../lib/boxOverlap";
import { drawCircleImage } from "../lib/circleImage";
import { withSourceAttribution } from "../lib/mapAttribution";
import { isPitch3D } from "../lib/mapPitch";
import { CLOSE_UP_ZOOM, FAR_OUT_ZOOM_THRESHOLD, zoomInIfFarOut } from "../lib/mapZoom";
import { findNearestTapTarget, type TapTarget } from "../lib/nearestTapTarget";
import { NYC_BOUNDS } from "../lib/nycBounds";
import { buildFogAroundShapes, buildNeighborhoodFog, chooseVisibleFog } from "../lib/mapFog";
import { buildSelectedNeighborhoodsFilter } from "../lib/neighborhoodOutlineFilter";
import { placesToGeoJson } from "../lib/placesToGeoJson";
import { buildSelectedClusterBadges } from "../lib/selectedClusterBadge";
import { findSelectedNeighborhoodsBounds } from "../lib/selectedNeighborhoodsBounds";
import {
  BUILDING_COLOR,
  CATEGORY_COLORS,
  COLOR_INK,
  COLOR_PAPER,
  MAP_FOG_COLOR,
  MAP_FOG_OPACITY,
  NEIGHBORHOOD_OUTLINE_COLOR,
  PIN_OUTLINE_COLOR,
  SELECTED_PIN_OUTLINE_COLOR,
} from "../theme";
import { PLACE_CATEGORIES, type Neighborhood, type Place } from "../types/place";
import { AutoClosingAttributionControl } from "./AutoClosingAttributionControl";
import { NavigationWith3DToggleControl, type CameraFocus } from "./NavigationWith3DToggleControl";

// MapLibre does its heavy lifting (parsing map tiles) in a Web Worker, a separate script
// running in the background. By default it guesses the worker's URL as "next to my own
// file", which is wrong once Vite has bundled MapLibre, so we tell it the real URL.
// This must run before the first map is created; module top level guarantees that.
setWorkerUrl(maplibreWorkerUrl);

// Free vector map style from OpenFreeMap (no API key needed).
const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

// The map credits shown by the attribution control (the ⓘ). They replace the ones the
// OpenFreeMap tiles bring along ("OpenFreeMap © OpenMapTiles Data from OpenStreetMap"),
// with the same three links. OpenStreetMap's license (ODbL) and OpenMapTiles' (CC-BY)
// require these credits to stay visible and linked.
const MAP_DATA_ATTRIBUTION_HTML = [
  '<a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">© OpenFreeMap</a>',
  '<a href="https://www.openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a>',
  '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>',
].join(" ");

// Fading out map overlays the open credits would cover (see the effect that uses them).
// Closer than this many pixels counts as covering, so they never visibly touch.
const CREDITS_CLEARANCE_PIXELS = 4;
const HIDDEN_BY_CREDITS_CLASS = "is-hidden-by-credits";
// The zoom/3D pill (MapLibre's control group in the top-left corner).
const ZOOM_PILL_SELECTOR = ".maplibregl-ctrl-top-left .maplibregl-ctrl-group";

// Greenwich Village, roughly Washington Square Park.
// MapLibre always takes coordinates as [longitude, latitude].
const GREENWICH_VILLAGE_CENTER: [number, number] = [-73.995, 40.73];
const INITIAL_ZOOM = 15;

// Keep the map on New York City (see constrainCameraToCity): zoomed all the way out,
// the whole city fits the screen with this much room around it; zoomed in, you can pan
// only this far past its edges, so the city never leaves the screen.
const CITY_EDGE_MARGIN_PIXELS = 40;
// The lowest zoom ever allowed. The real limit is "the city fits this screen"; this
// floor only matters for a hidden (0×0) or tiny map. Below a landscape phone's ~8.3.
const MAP_MIN_ZOOM = 7;

// 3D buildings. The map style's vector data (its source is named "openmaptiles") has a
// "building" layer with each building's height in metres ("render_height") and the
// height its base starts at ("render_min_height"; above 0 for parts that overhang).
const BASE_MAP_VECTOR_SOURCE_ID = "openmaptiles";
const BASE_MAP_BUILDING_SOURCE_LAYER = "building";
const BUILDINGS_3D_LAYER_ID = "buildings-3d";
// Below this zoom the style's own flat buildings show instead, so zoomed-out views
// (thousands of buildings) stay fast. From here, buildings grow from flat (height 0)
// to their full height, and fade in, so they ease in rather than pop in.
// The same as the "far out" threshold, so turning 3D on from far out (which zooms in
// to CLOSE_UP_ZOOM) always shows buildings.
const BUILDINGS_3D_MIN_ZOOM = FAR_OUT_ZOOM_THRESHOLD;
const BUILDINGS_3D_FULL_HEIGHT_ZOOM = 16;
// Fully faded in at the close-up zoom, so a 3D or place zoom-in shows them solid.
const BUILDINGS_3D_FULL_OPACITY_ZOOM = CLOSE_UP_ZOOM;
// See-through, so the dense city stays airy and the streets show through.
const BUILDINGS_3D_OPACITY = 0.6;
// How strongly MapLibre's light shades the walls (0 = no shading, 1 = strongest).
// Shaded walls get (1 - this) of the roof's brightness. MapLibre's default of 0.5
// makes them half as bright, a heavy dark gray; 0.15 keeps them only slightly darker.
// The light affects only 3D (fill-extrusion) layers, and ours is the only one.
const BUILDINGS_LIGHT_INTENSITY = 0.15;

// The "paint" options of a circle or line layer, taken from MapLibre's own types, so
// style values defined on their own (like the color expression below) are still checked
// by TypeScript.
type CirclePaint = NonNullable<Extract<AddLayerObject, { type: "circle" }>["paint"]>;
type LinePaint = NonNullable<Extract<AddLayerObject, { type: "line" }>["paint"]>;

// Outlines around the selected neighborhoods, drawn on top of the fog (see where the
// layer is added). Thin and calm: a hairline when zoomed out, a little thicker up close.
const NEIGHBORHOODS_SOURCE_ID = "neighborhoods";
const NEIGHBORHOOD_OUTLINES_LAYER_ID = "neighborhood-outlines";
const NEIGHBORHOOD_OUTLINE_WIDTH_BY_ZOOM: LinePaint["line-width"] = [
  "interpolate",
  ["linear"],
  ["zoom"],
  12,
  1,
  15,
  1.5,
  18,
  2.5,
];

// Fog over everything except the selected neighborhoods: one world-sized shape with a
// hole per selected neighborhood, rebuilt by buildNeighborhoodFog when the selection
// changes.
const NEIGHBORHOOD_FOG_SOURCE_ID = "neighborhood-fog";
const NEIGHBORHOOD_FOG_LAYER_ID = "neighborhood-fog";

// Fog over everything outside the city, shown when no neighborhood is selected: one
// world-sized shape with the city outline as its hole. Its data is set once, when the
// outline has downloaded; after that only its visibility changes (see Effect 3c).
const CITY_FOG_SOURCE_ID = "city-fog";
const CITY_FOG_LAYER_ID = "city-fog";
// How long the city fog takes to fade in once its outline has downloaded, so it eases
// in instead of popping in a moment after the map appears. A little longer than
// MapLibre's usual 300 ms, because MapLibre is still processing the shape for part of it.
const CITY_FOG_FADE_IN_DURATION = 400;

// Names we give our source (the data) and layers (how the data is drawn).
// From bottom to top: the base map's ground, roads and flat buildings, then the 3D
// buildings, the fog (city or neighborhood, never both), the neighborhood outlines, the
// base map's labels, and finally our layers in the order they are added: the three hit
// areas (pins, clusters, selected pin), then pins, then clusters, then the clusters'
// counts, then the selected pin, then its badge (the count of the cluster it's in, if any).
const PLACES_SOURCE_ID = "places";
// Only the selected place, in a source of its own without clustering, so its pin stays
// visible while the place is also counted inside a cluster.
const SELECTED_PLACE_SOURCE_ID = "selected-place";
// The selected pin's count badges, one per zoom level (see buildSelectedClusterBadges).
const SELECTED_CLUSTER_BADGE_SOURCE_ID = "selected-cluster-badge";
const PLACES_HIT_AREA_LAYER_ID = "places-hit-area";
const PLACE_CLUSTERS_HIT_AREA_LAYER_ID = "places-clusters-hit-area";
const SELECTED_PLACE_HIT_AREA_LAYER_ID = "places-selected-hit-area";
const PLACES_LAYER_ID = "places-circles";
const PLACE_CLUSTERS_LAYER_ID = "places-clusters";
const PLACE_CLUSTER_COUNTS_LAYER_ID = "places-cluster-counts";
const SELECTED_PLACE_LAYER_ID = "places-selected";
const SELECTED_CLUSTER_BADGE_LAYER_ID = "places-selected-cluster-badge";
const SELECTED_CLUSTER_BADGE_IMAGE_ID = "selected-cluster-badge";

// Clustering: when zoomed out, pins that would crowd each other are merged into one dark
// circle with a count. MapLibre does the grouping, and redoes it when the places change.
// How close (in pixels) pins must be to merge: about the size of two pins side by side.
const CLUSTER_RADIUS_PIXELS = 30;
// The last whole zoom level that still merges pins. One below the close-up zoom, so from
// CLOSE_UP_ZOOM up every place has its own pin.
const CLUSTER_MAX_ZOOM = CLOSE_UP_ZOOM - 1;
// Must be a font the base map's style provides (Noto Sans Regular, Italic or Bold).
const CLUSTER_COUNT_FONT = ["Noto Sans Bold"];
const CLUSTER_COUNT_TEXT_SIZE = 11;

// MapLibre gives clusters (and only clusters) a "point_count" property.
const IS_SINGLE_PLACE_FILTER: FilterSpecification = ["!", ["has", "point_count"]];
// The cluster holding the selected place isn't drawn: the selected pin stands in for it,
// with the count on its badge. "isSelected" on a cluster comes from clusterProperties below.
const IS_CLUSTER_WITHOUT_SELECTED_PLACE_FILTER: FilterSpecification = [
  "all",
  ["has", "point_count"],
  ["!", ["get", "isSelected"]],
];

// The selected pin's size: [zoom, radius in pixels] steps, with a smooth change in between.
const SELECTED_PIN_RADIUS_STEPS = [
  [11, 7],
  [15, 11],
  [18, 14],
] as const;
const SELECTED_PIN_OUTLINE_WIDTH = 3;
const SELECTED_PIN_RADIUS_BY_ZOOM: CirclePaint["circle-radius"] = [
  "interpolate",
  ["linear"],
  ["zoom"],
  ...SELECTED_PIN_RADIUS_STEPS.flat(),
];

// The count badge on the selected pin.
const SELECTED_CLUSTER_BADGE_DIAMETER = 17;
const SELECTED_CLUSTER_BADGE_OUTLINE_WIDTH = 1.5;
const SELECTED_CLUSTER_BADGE_TEXT_SIZE = 10;
// The badge image is drawn at 3x, so it's sharp on phone and Retina screens.
const SELECTED_CLUSTER_BADGE_PIXEL_RATIO = 3;

// How far the badge's center sits from the pin's center: on the pin's outer edge, halfway
// between up and right (45 degrees), at every zoom. Pixels times unitsPerPixel.
function buildBadgeOffsetByZoom(unitsPerPixel: number): ExpressionSpecification {
  return [
    "interpolate",
    ["linear"],
    ["zoom"],
    ...SELECTED_PIN_RADIUS_STEPS.flatMap(([zoom, radius]) => {
      const offset = (radius + SELECTED_PIN_OUTLINE_WIDTH) * Math.SQRT1_2 * unitsPerPixel;
      // Negative is up.
      return [zoom, ["literal", [offset, -offset]]];
    }),
  ] as ExpressionSpecification;
}

// Radius of the invisible tap target. 22px radius ≈ 44px across, the commonly
// recommended minimum size for something you tap with a finger.
const HIT_AREA_RADIUS = 22;
// The hit areas draw nothing (opacity 0), but MapLibre still finds them under a click.
const HIT_AREA_PAINT: CirclePaint = {
  "circle-radius": HIT_AREA_RADIUS,
  "circle-color": "#000000",
  "circle-opacity": 0,
};
// Every layer a tap or hover on a pin or cluster is tested against.
const HIT_AREA_LAYER_IDS = [
  PLACES_HIT_AREA_LAYER_ID,
  PLACE_CLUSTERS_HIT_AREA_LAYER_ID,
  SELECTED_PLACE_HIT_AREA_LAYER_ID,
  SELECTED_CLUSTER_BADGE_LAYER_ID,
];

// Used only if a feature somehow has a category with no color.
const FALLBACK_PIN_COLOR = "#888888";

// How long the glide to a selected pin or a clicked cluster takes.
const GLIDE_DURATION = 600;

// Room to keep around a clicked cluster's pins or the selected neighborhoods, so nothing
// sits right at the edge.
const FIT_PADDING_PIXELS = 40;
// The closest a cluster or badge click zooms in. One past where the last clusters split, so
// even a click just before that point clearly moves the map and spreads the pins out.
const CLUSTER_CLICK_MAX_ZOOM = CLOSE_UP_ZOOM + 1;
// On phones with a card open: what only fits from further out than this would be tiny, or
// behind the card (the city limits stop the map from sliding up far enough).
const LOWEST_ZOOM_ABOVE_CARD = 10.5;

// The category list split into its first item and the rest (used by the color expression).
const [firstCategory, ...otherCategories] = PLACE_CATEGORIES;

// Pick a color by reading each feature's "category" property:
// ["match", input, "album_location", "#A0329B", "venue", "#D9412B", ..., fallback]
// MapLibre's types require at least one category/color pair to be written out,
// so the first pair is explicit and the rest are spread in after it.
const CATEGORY_COLOR_EXPRESSION: CirclePaint["circle-color"] = [
  "match",
  ["get", "category"],
  firstCategory,
  CATEGORY_COLORS[firstCategory],
  ...otherCategories.flatMap((category) => [category, CATEGORY_COLORS[category]]),
  FALLBACK_PIN_COLOR,
];

// Turns a feature from one of the hit-area layers into the pin or cluster it stands for,
// or null if it's neither (which shouldn't happen). The selected pin and its badge stand for
// the cluster they're in, if any: it isn't drawn, but it's still in the places source.
function readTapTarget(map: MapLibreMap, feature: MapGeoJSONFeature): TapTarget | null {
  if (feature.geometry.type !== "Point") return null;
  const [longitude, latitude] = feature.geometry.coordinates;
  const screenPosition = map.project([longitude, latitude]);
  const [placesFeature] =
    feature.source === PLACES_SOURCE_ID
      ? [feature]
      : map.querySourceFeatures(PLACES_SOURCE_ID, { filter: ["get", "isSelected"] });
  // MapLibre gives clusters (and only clusters) a "cluster_id".
  const clusterId: unknown = placesFeature?.properties.cluster_id;
  if (typeof clusterId === "number") return { kind: "cluster", clusterId, screenPosition };
  const placeId: unknown = feature.properties.id;
  if (typeof placeId === "string") return { kind: "place", placeId, screenPosition };
  return null;
}

interface MapViewProps {
  places: Place[];
  selectedPlaceId: string | null;
  // Called with a place id when a pin is clicked, or null when empty map is clicked.
  onSelectPlace: (placeId: string | null) => void;
  // The part of the map hidden behind an overlay (the details card), or null if
  // nothing covers it or it hasn't been measured yet.
  coveredArea: CoveredArea | null;
  // Neighborhoods to outline on the map (none: no outlines).
  selectedNeighborhoods: readonly Neighborhood[];
  // The map legend (rendered next to the map), faded out while the open credits overlap it.
  legendRef: RefObject<HTMLElement | null>;
}

function MapView({
  places,
  selectedPlaceId,
  onSelectPlace,
  coveredArea,
  selectedNeighborhoods,
  legendRef,
}: MapViewProps) {
  // The <div> MapLibre draws the map into.
  const mapContainerRef = useRef<HTMLDivElement>(null);
  // The map, stored in state (not a ref) and only set once it has finished loading.
  // Changing state re-renders, so the effects below re-run as soon as the map is ready.
  const [map, setMap] = useState<MapLibreMap | null>(null);
  // Whether the city fog has its data (the city outline downloaded and turned into fog).
  // Until then, and if the download fails, no city fog is shown.
  const [isCityOutlineLoaded, setIsCityOutlineLoaded] = useState(false);
  // The map data credits' element while they're open next to the ⓘ, otherwise null.
  const [openCreditsElement, setOpenCreditsElement] = useState<HTMLElement | null>(null);

  // An "Effect Event": a function that can be called from inside an effect and always
  // sees the latest onSelectPlace, without being an effect dependency. So even if the
  // parent passes a brand-new callback on every render, the click listener below is
  // registered once and never removed and re-added.
  const selectPlace = useEffectEvent((placeId: string | null) => {
    onSelectPlace(placeId);
  });

  // Glides to a box (around a clicked cluster's places, or the selected neighborhoods), as
  // close as it all fits on screen, but never further out than lowestZoom. An Effect Event
  // too, so it reads the latest covered area without re-running an effect when that changes.
  // Like Effect 4, it centers in the part of the map the card doesn't cover and respects
  // reduced motion.
  const glideToBounds = useEffectEvent((bounds: LngLatBounds, lowestZoom: number) => {
    if (!map) return;
    // Only the zoom is used: MapLibre's center ignores the tilt, so in 3D it would be off.
    // It's undefined if the card leaves no room for the padding.
    const zoomThatFits = map.cameraForBounds(bounds, {
      bearing: map.getBearing(),
      maxZoom: CLUSTER_CLICK_MAX_ZOOM,
      padding: {
        top: FIT_PADDING_PIXELS,
        left: FIT_PADDING_PIXELS,
        right: FIT_PADDING_PIXELS + (coveredArea?.right ?? 0),
        bottom: FIT_PADDING_PIXELS + (coveredArea?.bottom ?? 0),
      },
    })?.zoom;
    const zoom = Math.max(lowestZoom, zoomThatFits ?? CLOSE_UP_ZOOM);
    // Too far out to be useful above a phone's card: glide to the open place's pin instead.
    const placeToShowInstead =
      coveredArea?.bottom && zoom < LOWEST_ZOOM_ABOVE_CARD
        ? places.find((place) => place.id === selectedPlaceId)
        : undefined;
    map.easeTo({
      center: placeToShowInstead
        ? [placeToShowInstead.longitude, placeToShowInstead.latitude]
        : bounds.getCenter(),
      offset: offsetToVisibleAreaCenter(coveredArea),
      zoom: placeToShowInstead ? zoomInIfFarOut(map.getZoom()) : zoom,
      duration: GLIDE_DURATION,
    });
  });

  // Cancels the clicked cluster we're still waiting on (see Effect 5), if any.
  const pendingClusterClickRef = useRef<AbortController | null>(null);

  // Where turning 3D on should land: the selected pin, centered in the part of the map
  // the card doesn't cover, or null (nothing selected). A ref, kept up to date by the
  // effect below, so the 3D button (created once, outside React) can read the latest
  // value at the moment it's pressed.
  const cameraFocusForTurningOn3DRef = useRef<CameraFocus | null>(null);

  // The place the map last glided to and where its card was ("bottom" or "side"), so Effect 4
  // glides once per selection, and once more when turning the phone moves the card. Not when
  // filters, search or the card's size change while that place stays selected.
  const lastGlideRef = useRef<string | null>(null);

  // Effect 1: create the map once, add the source and layers when it loads,
  // and destroy everything when the component unmounts.
  useEffect(() => {
    const mapContainer = mapContainerRef.current;
    if (!mapContainer) return;

    const mapInstance = new MapLibreMap({
      container: mapContainer,
      style: MAP_STYLE_URL,
      center: GREENWICH_VILLAGE_CENTER,
      zoom: INITIAL_ZOOM,
      minZoom: MAP_MIN_ZOOM,
      // The map data credits are added below, as a control that closes on its own.
      attributionControl: false,
      // Show our short credits instead of the ones the base map's tiles bring along.
      transformStyle: (_previousStyle, nextStyle) =>
        withSourceAttribution(nextStyle, BASE_MAP_VECTOR_SOURCE_ID, MAP_DATA_ATTRIBUTION_HTML),
    });
    // Replaces MapLibre's own limits (maxBounds, minZoom) with ours, which depend on
    // the zoom and the map's size. MapLibre calls this for every camera change (pan,
    // zoom, glide, resize) and uses the answer; the − button also asks it where zooming
    // out stops. The canvas size is the size MapLibre is drawing at right now. Set
    // right after creation: the starting view (Greenwich Village, zoom 15) is allowed.
    mapInstance.setTransformConstrain((requestedCenter, requestedZoom) => {
      const mapCanvas = mapInstance.getCanvas();
      const constrainedCamera = constrainCameraToCity(
        { longitude: requestedCenter.lng, latitude: requestedCenter.lat, zoom: requestedZoom },
        { width: mapCanvas.clientWidth, height: mapCanvas.clientHeight },
        {
          cityBounds: NYC_BOUNDS,
          edgeMarginPixels: CITY_EDGE_MARGIN_PIXELS,
          lowestZoom: MAP_MIN_ZOOM,
          highestZoom: mapInstance.getMaxZoom(),
        },
      );
      return {
        center: new LngLat(constrainedCamera.longitude, constrainedCamera.latitude),
        zoom: constrainedCamera.zoom,
      };
    });
    // Zoom, compass and 3D buttons. Top-left, because the details card can cover the
    // top-right corner. On big screens, MapView.css moves them to the bottom left.
    mapInstance.addControl(
      new NavigationWith3DToggleControl({
        buildingsLayerId: BUILDINGS_3D_LAYER_ID,
        getCameraFocusForTurningOn3D: () => cameraFocusForTurningOn3DRef.current,
      }),
      "top-left",
    );
    // The map data credits (bottom-right), without MapLibre's default "MapLibre" link.
    // The same compact ⓘ setting as MapLibre's default, at every map width.
    // It reports when the credits open and close (a state setter: a stable callback).
    mapInstance.addControl(
      new AutoClosingAttributionControl({ compact: true }, setOpenCreditsElement),
      "bottom-right",
    );

    // Sources and layers can only be added once the style has loaded.
    const loadSubscription = mapInstance.on("load", () => {
      // The first "symbol" layer is where the base map's labels start; our ground-level
      // layers go under it so street names stay readable.
      // undefined (no labels found) means "on top", still under our pins.
      const firstLabelLayerId = mapInstance
        .getStyle()
        .layers.find((layer) => layer.type === "symbol")?.id;

      // 3D buildings, drawn under the base map's labels, so street names stay readable,
      // and under our pins (added below, on top of everything).
      if (mapInstance.getSource(BASE_MAP_VECTOR_SOURCE_ID)) {
        // Soft light, so walls are only a little darker than roofs.
        mapInstance.setLight({ intensity: BUILDINGS_LIGHT_INTENSITY });
        mapInstance.addLayer(
          {
            id: BUILDINGS_3D_LAYER_ID,
            type: "fill-extrusion",
            source: BASE_MAP_VECTOR_SOURCE_ID,
            "source-layer": BASE_MAP_BUILDING_SOURCE_LAYER,
            minzoom: BUILDINGS_3D_MIN_ZOOM,
            // Shown only in 3D (tilted); the 3D button's control switches this. Starts
            // from the current pitch, which is flat (2D) on load.
            layout: { visibility: isPitch3D(mapInstance.getPitch()) ? "visible" : "none" },
            // Skip outlines whose separate parts are also in the data (hide_3d), or both
            // would be drawn in the same place and flicker.
            filter: ["!=", ["get", "hide_3d"], true],
            paint: {
              "fill-extrusion-color": BUILDING_COLOR,
              // Flat at the min zoom, real height (in metres) by the full-height zoom.
              "fill-extrusion-height": [
                "interpolate",
                ["linear"],
                ["zoom"],
                BUILDINGS_3D_MIN_ZOOM,
                0,
                BUILDINGS_3D_FULL_HEIGHT_ZOOM,
                ["coalesce", ["get", "render_height"], 0],
              ],
              "fill-extrusion-base": [
                "interpolate",
                ["linear"],
                ["zoom"],
                BUILDINGS_3D_MIN_ZOOM,
                0,
                BUILDINGS_3D_FULL_HEIGHT_ZOOM,
                ["coalesce", ["get", "render_min_height"], 0],
              ],
              "fill-extrusion-opacity": [
                "interpolate",
                ["linear"],
                ["zoom"],
                BUILDINGS_3D_MIN_ZOOM,
                0,
                BUILDINGS_3D_FULL_OPACITY_ZOOM,
                BUILDINGS_3D_OPACITY,
              ],
              // No darkening toward the foot of each wall: one even, soft wall tone.
              "fill-extrusion-vertical-gradient": false,
            },
          },
          firstLabelLayerId,
        );
      }

      // Fog over everything outside the city. Same place in the layer order as the
      // neighborhood fog below (only one of them is ever visible). Starts empty and
      // hidden; Effect 1b fills it in and fades it in, and Effect 3c shows it.
      mapInstance.addSource(CITY_FOG_SOURCE_ID, {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      mapInstance.addLayer(
        {
          id: CITY_FOG_LAYER_ID,
          type: "fill",
          source: CITY_FOG_SOURCE_ID,
          layout: { visibility: "none" },
          paint: {
            "fill-color": MAP_FOG_COLOR,
            // See-through until the outline arrives; Effect 1b then raises it to
            // MAP_FOG_OPACITY, and this transition turns that into a fade-in.
            "fill-opacity": 0,
            "fill-opacity-transition": { duration: CITY_FOG_FADE_IN_DURATION, delay: 0 },
            // On (unlike the neighborhood fog): the city outline is one shape with no
            // shared borders and no outline drawn on top, so without smoothing the
            // coastline would show pixel stair-steps.
            "fill-antialias": true,
          },
        },
        firstLabelLayerId,
      );

      // Fog over everything outside the selected neighborhoods. Above the 3D buildings,
      // so buildings outside are dimmed too; under the labels, so every street name stays
      // readable. Starts empty (nothing selected); Effect 3b fills it in.
      mapInstance.addSource(NEIGHBORHOOD_FOG_SOURCE_ID, {
        type: "geojson",
        data: buildNeighborhoodFog([], neighborhoodBoundaries),
      });
      mapInstance.addLayer(
        {
          id: NEIGHBORHOOD_FOG_LAYER_ID,
          type: "fill",
          source: NEIGHBORHOOD_FOG_SOURCE_ID,
          paint: {
            "fill-color": MAP_FOG_COLOR,
            "fill-opacity": MAP_FOG_OPACITY,
            // Off: antialiasing draws an extra see-through line along every edge, which
            // would leave a faint fog line where two selected neighbors meet and a darker
            // rim around each hole. Every edge of this fog is a neighborhood border, and the
            // outlines drawn on top cover it, so the hard edge never shows.
            "fill-antialias": false,
          },
        },
        firstLabelLayerId,
      );

      // The neighborhood shapes (bundled, so MapLibre doesn't download anything) and
      // their outlines, on top of the fog: the border stays crisp instead of half-fogged,
      // and it covers the fog's edge. Under the labels; our pins come after, on top.
      // The filter starts empty (nothing selected); Effect 3b changes it.
      mapInstance.addSource(NEIGHBORHOODS_SOURCE_ID, {
        type: "geojson",
        data: neighborhoodBoundaries,
      });
      mapInstance.addLayer(
        {
          id: NEIGHBORHOOD_OUTLINES_LAYER_ID,
          type: "line",
          source: NEIGHBORHOODS_SOURCE_ID,
          filter: buildSelectedNeighborhoodsFilter([]),
          layout: { "line-join": "round", "line-cap": "round" },
          paint: {
            "line-color": NEIGHBORHOOD_OUTLINE_COLOR,
            "line-width": NEIGHBORHOOD_OUTLINE_WIDTH_BY_ZOOM,
          },
        },
        firstLabelLayerId,
      );

      mapInstance.addSource(PLACES_SOURCE_ID, {
        type: "geojson",
        // Start empty; Effect 2 fills in the real places.
        data: placesToGeoJson([]),
        cluster: true,
        clusterRadius: CLUSTER_RADIUS_PIXELS,
        clusterMaxZoom: CLUSTER_MAX_ZOOM,
        // Marks a cluster as selected if any place in it is.
        clusterProperties: { isSelected: ["any", ["get", "isSelected"]] },
      });
      mapInstance.addSource(SELECTED_PLACE_SOURCE_ID, {
        type: "geojson",
        // Start empty (nothing selected); Effect 3 fills in the selected place.
        data: placesToGeoJson([]),
      });
      mapInstance.addSource(SELECTED_CLUSTER_BADGE_SOURCE_ID, {
        type: "geojson",
        // Start empty too; Effect 2 fills in the badges.
        data: { type: "FeatureCollection", features: [] },
      });

      // Layer 1: a big invisible circle under each pin (not under clusters). Clicks and
      // hovers are tested against it, so pins are easy to tap.
      mapInstance.addLayer({
        id: PLACES_HIT_AREA_LAYER_ID,
        type: "circle",
        source: PLACES_SOURCE_ID,
        filter: IS_SINGLE_PLACE_FILTER,
        paint: HIT_AREA_PAINT,
      });

      // Layer 2: the same for clusters, except the one holding the selected place.
      mapInstance.addLayer({
        id: PLACE_CLUSTERS_HIT_AREA_LAYER_ID,
        type: "circle",
        source: PLACES_SOURCE_ID,
        filter: IS_CLUSTER_WITHOUT_SELECTED_PLACE_FILTER,
        paint: HIT_AREA_PAINT,
      });

      // Layer 3: the same for the selected pin, which layer 1 misses while the place is
      // inside a cluster.
      mapInstance.addLayer({
        id: SELECTED_PLACE_HIT_AREA_LAYER_ID,
        type: "circle",
        source: SELECTED_PLACE_SOURCE_ID,
        paint: HIT_AREA_PAINT,
      });

      // Layer 4: the visible pins (single places only), colored by category.
      mapInstance.addLayer({
        id: PLACES_LAYER_ID,
        type: "circle",
        source: PLACES_SOURCE_ID,
        filter: IS_SINGLE_PLACE_FILTER,
        paint: {
          "circle-color": CATEGORY_COLOR_EXPRESSION,
          // Smaller pins when zoomed out, bigger when zoomed in.
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 11, 4, 15, 7, 18, 10],
          "circle-stroke-color": PIN_OUTLINE_COLOR,
          "circle-stroke-width": 2,
        },
      });

      // Layer 5: clusters, except the one holding the selected place. Dark, so they don't
      // look like any category, and a little bigger than a pin at the same zoom.
      mapInstance.addLayer({
        id: PLACE_CLUSTERS_LAYER_ID,
        type: "circle",
        source: PLACES_SOURCE_ID,
        filter: IS_CLUSTER_WITHOUT_SELECTED_PLACE_FILTER,
        paint: {
          "circle-color": COLOR_INK,
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 11, 9, 15, 12],
          "circle-stroke-color": PIN_OUTLINE_COLOR,
          "circle-stroke-width": 2,
        },
      });

      // Layer 6: how many places each cluster holds.
      mapInstance.addLayer({
        id: PLACE_CLUSTER_COUNTS_LAYER_ID,
        type: "symbol",
        source: PLACES_SOURCE_ID,
        filter: IS_CLUSTER_WITHOUT_SELECTED_PLACE_FILTER,
        layout: {
          "text-field": ["get", "point_count_abbreviated"],
          "text-font": CLUSTER_COUNT_FONT,
          "text-size": CLUSTER_COUNT_TEXT_SIZE,
          // Always show the count: MapLibre normally hides text that touches other text.
          "text-allow-overlap": true,
        },
        paint: { "text-color": COLOR_PAPER },
      });

      // Layer 7: the selected pin again, bigger and with a dark ring, on top of
      // the other pins and the clusters. Its source holds only the selected place.
      mapInstance.addLayer({
        id: SELECTED_PLACE_LAYER_ID,
        type: "circle",
        source: SELECTED_PLACE_SOURCE_ID,
        paint: {
          "circle-color": CATEGORY_COLOR_EXPRESSION,
          "circle-radius": SELECTED_PIN_RADIUS_BY_ZOOM,
          "circle-stroke-color": SELECTED_PIN_OUTLINE_COLOR,
          "circle-stroke-width": SELECTED_PIN_OUTLINE_WIDTH,
        },
      });

      // Layer 8: the count of the cluster the selected place is in, as a small badge on
      // the selected pin's top right edge. Symbols always face the screen, so the badge
      // stays at the top right when the map is rotated or tilted.
      mapInstance.addImage(
        SELECTED_CLUSTER_BADGE_IMAGE_ID,
        drawCircleImage({
          diameterPixels: SELECTED_CLUSTER_BADGE_DIAMETER,
          fillColor: COLOR_INK,
          outlineColor: PIN_OUTLINE_COLOR,
          outlineWidthPixels: SELECTED_CLUSTER_BADGE_OUTLINE_WIDTH,
          pixelRatio: SELECTED_CLUSTER_BADGE_PIXEL_RATIO,
        }),
        { pixelRatio: SELECTED_CLUSTER_BADGE_PIXEL_RATIO },
      );
      mapInstance.addLayer({
        id: SELECTED_CLUSTER_BADGE_LAYER_ID,
        type: "symbol",
        source: SELECTED_CLUSTER_BADGE_SOURCE_ID,
        // The source has one badge per zoom level; show only the current one.
        filter: ["==", ["get", "zoomLevel"], ["zoom"]],
        layout: {
          "icon-image": SELECTED_CLUSTER_BADGE_IMAGE_ID,
          "icon-offset": buildBadgeOffsetByZoom(1),
          "icon-allow-overlap": true,
          "text-field": ["to-string", ["get", "placeCount"]],
          "text-font": CLUSTER_COUNT_FONT,
          "text-size": SELECTED_CLUSTER_BADGE_TEXT_SIZE,
          // Text offsets are measured in text sizes instead of pixels.
          "text-offset": buildBadgeOffsetByZoom(1 / SELECTED_CLUSTER_BADGE_TEXT_SIZE),
          "text-allow-overlap": true,
        },
        paint: { "text-color": COLOR_PAPER },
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

  // Effect 1b: download the city outline once the map has loaded, turn it into the city
  // fog's data, and fade it in. Cancelled if the map goes away first. If it fails, log
  // it once and leave the city fog hidden; the rest of the map works as normal.
  useEffect(() => {
    if (!map) return;
    const abortController = new AbortController();

    fetchCityOutlineShape(abortController.signal)
      .then((cityOutlineShape) => {
        // Cancelled after the download finished, but before we got here.
        if (abortController.signal.aborted) return;
        map
          .getSource<GeoJSONSource>(CITY_FOG_SOURCE_ID)
          ?.setData(buildFogAroundShapes([cityOutlineShape]));
        // Fades in (see the layer's fill-opacity-transition). If a neighborhood is
        // selected right now, the fade happens while hidden, and the fog appears at full
        // opacity when the selection is cleared.
        map.setPaintProperty(CITY_FOG_LAYER_ID, "fill-opacity", MAP_FOG_OPACITY);
        setIsCityOutlineLoaded(true);
      })
      .catch((error: unknown) => {
        // Cancelling isn't a failure: the map is going away.
        if (abortController.signal.aborted) return;
        console.error("Couldn't load the city outline; showing no city fog.", error);
      });

    return () => {
      abortController.abort();
      setIsCityOutlineLoaded(false);
    };
  }, [map]);

  // Effect 2: whenever places or the selection change, swap the data of the clustered
  // places and of the selected pin's count badge. The layers stay as they are and simply
  // redraw, which is much cheaper than removing and re-adding them.
  useEffect(() => {
    if (!map) return;
    // The clusters are about to change, so an answer about an old one no longer counts.
    pendingClusterClickRef.current?.abort();
    const placeFeatures = placesToGeoJson(places, selectedPlaceId);
    map.getSource<GeoJSONSource>(PLACES_SOURCE_ID)?.setData(placeFeatures);
    map.getSource<GeoJSONSource>(SELECTED_CLUSTER_BADGE_SOURCE_ID)?.setData(
      buildSelectedClusterBadges(placeFeatures, {
        radiusPixels: CLUSTER_RADIUS_PIXELS,
        maxZoom: CLUSTER_MAX_ZOOM,
      }),
    );
  }, [map, places, selectedPlaceId]);

  // Effect 3: put the selected place, or nothing, in the selected pin's own source.
  useEffect(() => {
    if (!map) return;
    const selectedPlace = places.find((place) => place.id === selectedPlaceId);
    map
      .getSource<GeoJSONSource>(SELECTED_PLACE_SOURCE_ID)
      ?.setData(placesToGeoJson(selectedPlace ? [selectedPlace] : []));
  }, [map, places, selectedPlaceId]);

  // Effect 3b: outline the selected neighborhoods and fog everything else. The layers
  // stay; only the outline filter and the fog's data change. Safe from the start: map
  // is only set at the end of the "load" handler, after both layers were added.
  useEffect(() => {
    if (!map) return;
    map.setFilter(
      NEIGHBORHOOD_OUTLINES_LAYER_ID,
      buildSelectedNeighborhoodsFilter(selectedNeighborhoods),
    );
    map
      .getSource<GeoJSONSource>(NEIGHBORHOOD_FOG_SOURCE_ID)
      ?.setData(buildNeighborhoodFog(selectedNeighborhoods, neighborhoodBoundaries));
  }, [map, selectedNeighborhoods]);

  // Effect 3c: show exactly one fog, or none (see chooseVisibleFog), by switching the
  // two fog layers' visibility. Their data stays as it is.
  useEffect(() => {
    if (!map) return;
    const visibleFog = chooseVisibleFog({ selectedNeighborhoods, isCityOutlineLoaded });
    map.setLayoutProperty(
      CITY_FOG_LAYER_ID,
      "visibility",
      visibleFog === "city" ? "visible" : "none",
    );
    map.setLayoutProperty(
      NEIGHBORHOOD_FOG_LAYER_ID,
      "visibility",
      visibleFog === "neighborhood" ? "visible" : "none",
    );
  }, [map, selectedNeighborhoods, isCityOutlineLoaded]);

  // Effect 3d: when the selected neighborhoods change, glide so they all fit on screen,
  // zooming out if needed. None selected: leave the map where it is.
  // In a phone's list view the map is hidden and has no size, so wait until it's shown:
  // MapLibre then fires "resize". Picking a place shows the map too, but Effect 4 glides
  // after this, so the place wins. A newer change to the neighborhoods cancels the wait.
  useEffect(() => {
    if (!map) return;
    const bounds = findSelectedNeighborhoodsBounds(selectedNeighborhoods, neighborhoodBoundaries);
    if (!bounds) return;
    const glideOnceVisible = () => {
      if (map.getContainer().clientWidth === 0) return;
      resizeSubscription.unsubscribe();
      glideToBounds(bounds, MAP_MIN_ZOOM);
    };
    const resizeSubscription = map.on("resize", glideOnceVisible);
    glideOnceVisible();
    return () => resizeSubscription.unsubscribe();
  }, [map, selectedNeighborhoods]);

  // Effect: keep the 3D button's landing spot in step with the selection and the card.
  useEffect(() => {
    const selectedPlace = places.find((place) => place.id === selectedPlaceId);
    cameraFocusForTurningOn3DRef.current = selectedPlace
      ? {
          center: [selectedPlace.longitude, selectedPlace.latitude],
          offset: offsetToVisibleAreaCenter(coveredArea),
        }
      : null;
  }, [places, selectedPlaceId, coveredArea]);

  // Effect: on phones the card is a full-width bottom sheet, which would hide the map
  // data credits (bottom-right; the OSM license requires them to stay visible). Tell
  // the CSS how much the sheet covers, so the bottom-right corner moves up above it.
  // On desktop the card covers the right side, not the bottom, so this stays 0px.
  useEffect(() => {
    if (!map) return;
    map.getContainer().style.setProperty("--map-covered-bottom", `${coveredArea?.bottom ?? 0}px`);
  }, [map, coveredArea]);

  // Effect: while the map credits are open next to the ⓘ, fade out the legend and the
  // zoom/3D pill wherever the credits box would cover them (or come within
  // CREDITS_CLEARANCE_PIXELS); they fade back in when the credits close (the cleanup).
  // Re-checked when the phone sheet moves the credits (coveredArea, applied by the
  // effect above). No resize listener: a map resize always closes the credits.
  useEffect(() => {
    if (!map || !openCreditsElement) return;
    const elementsToKeepClear = [
      legendRef.current,
      map.getContainer().querySelector<HTMLElement>(ZOOM_PILL_SELECTOR),
    ].filter((element) => element !== null);

    const creditsBox = openCreditsElement.getBoundingClientRect();
    for (const element of elementsToKeepClear) {
      const isCovered = doBoxesOverlap(
        creditsBox,
        element.getBoundingClientRect(),
        CREDITS_CLEARANCE_PIXELS,
      );
      element.classList.toggle(HIDDEN_BY_CREDITS_CLASS, isCovered);
    }
    return () => {
      for (const element of elementsToKeepClear) {
        element.classList.remove(HIDDEN_BY_CREDITS_CLASS);
      }
    };
  }, [map, openCreditsElement, coveredArea, legendRef]);

  // Effect 4: glide the map so a newly selected pin lands in the middle of the part of
  // the map the card doesn't cover. Once per selection, and again when the card moves between
  // the bottom and the side (the phone was turned): this effect also re-runs when
  // places (filters, search) or the card's measured size change, and those re-runs
  // mustn't pull the map back if the user has moved it since.
  useEffect(() => {
    // Nothing selected (including "selection just cleared"): leave the map where it is,
    // and forget the last glide, so selecting the same place again glides again.
    if (!selectedPlaceId) {
      lastGlideRef.current = null;
      return;
    }
    // No measurement yet: wait; this effect runs again once the card reports its size.
    if (!map || !coveredArea) return;
    // Already glided to this place with the card where it is now.
    const currentGlide = `${selectedPlaceId} ${coveredArea.bottom > 0 ? "bottom" : "side"}`;
    if (lastGlideRef.current === currentGlide) return;

    const selectedPlace = places.find((place) => place.id === selectedPlaceId);
    if (!selectedPlace) return;
    const selectedPlaceLngLat: [number, number] = [selectedPlace.longitude, selectedPlace.latitude];

    // MapLibre notices container size changes by itself, but only up to 50ms later.
    // On a phone, choosing a place from the list shows the (previously hidden, 0×0) map
    // and selects the place in the same moment, so this effect can run before MapLibre
    // has caught up. If the canvas doesn't match its container yet, resize it now, so the
    // math below uses the real map size.
    const mapContainer = map.getContainer();
    const mapCanvas = map.getCanvas();
    if (
      mapCanvas.clientWidth !== mapContainer.clientWidth ||
      mapCanvas.clientHeight !== mapContainer.clientHeight
    ) {
      map.resize();
    }

    // Center the pin in the uncovered part of the map. From far out, also zoom in close
    // (zoomInIfFarOut); otherwise keep the current zoom. The zoom is read only here,
    // once per selection, so zooming out by hand afterwards is never undone.
    // "offset" shifts the target away from the true center for this one move only;
    // half the covered width/height puts it in the middle of what's left.
    // (easeTo's "padding" option would do the same, but MapLibre keeps that padding
    // forever afterwards, which would shift the zoom buttons' center after the card closes.)
    // Reduced motion: MapLibre's easeTo already skips the animation (jumps instantly)
    // when the user has "prefers-reduced-motion: reduce" set, unless `essential: true`
    // is passed, so not passing it is all that's needed.
    map.easeTo({
      center: selectedPlaceLngLat,
      offset: offsetToVisibleAreaCenter(coveredArea),
      zoom: zoomInIfFarOut(map.getZoom()),
      duration: GLIDE_DURATION,
    });
    lastGlideRef.current = currentGlide;
  }, [map, places, selectedPlaceId, coveredArea]);

  // Effect 5: clicks and hover. Depends only on the map, so listeners are added once.
  useEffect(() => {
    if (!map) return;

    // Ask MapLibre which places the cluster holds, then glide to them. It answers a moment
    // later (its worker knows the clusters), so the answer is ignored if by then the user
    // clicked something else, the clusters changed (Effect 2) or the map is gone.
    const zoomIntoCluster = (clusterId: number) => {
      const abortController = new AbortController();
      pendingClusterClickRef.current = abortController;
      map
        .getSource<GeoJSONSource>(PLACES_SOURCE_ID)
        ?.getClusterLeaves(clusterId, Infinity, 0) // All of them, from the first one on.
        .then((placeFeatures) => {
          if (abortController.signal.aborted) return;
          const placeBounds = new LngLatBounds();
          for (const { geometry } of placeFeatures) {
            if (geometry.type !== "Point") continue;
            const [longitude, latitude] = geometry.coordinates;
            placeBounds.extend([longitude, latitude]);
          }
          // The current zoom as the lowest: a cluster click never zooms out.
          glideToBounds(placeBounds, map.getZoom());
        })
        .catch((error: unknown) => {
          // Cancelled: whatever went wrong no longer matters.
          if (abortController.signal.aborted) return;
          console.error("Couldn't zoom into the cluster.", error);
        });
    };

    // One handler for every click on the map: ask MapLibre which hit-area circles are
    // under the click point. The nearest one wins (hit areas overlap, and MapLibre lists
    // them by drawing order, not distance): a pin gets selected, a cluster (or the selected
    // pin with a badge) gets zoomed into and leaves the selection as it is. Nothing there
    // clears the selection. (Separate "pin click" and "map click" handlers would both fire
    // on a pin click.)
    const handleMapClick = (event: MapMouseEvent) => {
      // A new click replaces a cluster click that's still waiting for its answer.
      pendingClusterClickRef.current?.abort();

      const tapTargets = map
        .queryRenderedFeatures(event.point, { layers: HIT_AREA_LAYER_IDS })
        .map((feature) => readTapTarget(map, feature))
        .filter((tapTarget) => tapTarget !== null);
      const nearestTapTarget = findNearestTapTarget(event.point, tapTargets);
      if (nearestTapTarget?.kind === "cluster") {
        zoomIntoCluster(nearestTapTarget.clusterId);
      } else {
        selectPlace(nearestTapTarget?.placeId ?? null);
      }
    };
    const showPointerCursor = () => {
      map.getCanvas().style.cursor = "pointer";
    };
    const resetCursor = () => {
      map.getCanvas().style.cursor = "";
    };

    // Each map.on(...) returns a subscription we can cancel later.
    const subscriptions = [
      map.on("click", handleMapClick),
      map.on("mouseenter", HIT_AREA_LAYER_IDS, showPointerCursor),
      map.on("mouseleave", HIT_AREA_LAYER_IDS, resetCursor),
    ];

    return () => {
      for (const subscription of subscriptions) {
        subscription.unsubscribe();
      }
      pendingClusterClickRef.current?.abort();
      resetCursor();
    };
  }, [map]);

  return <div ref={mapContainerRef} style={{ height: "100%", width: "100%" }} />;
}

export default MapView;
