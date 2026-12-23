// Below this zoom the map counts as "far out": picking a place or turning 3D on zooms
// in to CLOSE_UP_ZOOM. It's also where MapView's 3D buildings start (their minzoom),
// so turning 3D on from far out always lands where buildings show.
export const FAR_OUT_ZOOM_THRESHOLD = 14;

// Close enough to read the streets around a pin; 3D buildings are fully faded in.
// Also where pins stop being merged into clusters (see MapView). Keep it a whole number:
// clustering only works in whole zoom levels.
export const CLOSE_UP_ZOOM = 15;

// The zoom to use when we focus on something: from far out, zoom in to CLOSE_UP_ZOOM;
// at FAR_OUT_ZOOM_THRESHOLD or closer, keep the current zoom (never zoom out).
export function zoomInIfFarOut(currentZoom: number): number {
  return currentZoom < FAR_OUT_ZOOM_THRESHOLD ? CLOSE_UP_ZOOM : currentZoom;
}

// The zoom to use when a cluster is clicked: where MapLibre says it splits, but never
// zooming out, and never past CLOSE_UP_ZOOM, where every cluster has split. The limits
// matter because MapLibre reads the splitting zoom from the cluster's id, without checking
// that the cluster still exists: right after the places change, it can be any number.
export function zoomToSplitCluster(currentZoom: number, clusterExpansionZoom: number): number {
  return Math.max(currentZoom, Math.min(clusterExpansionZoom, CLOSE_UP_ZOOM));
}
