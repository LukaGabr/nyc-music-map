import type { MultiPolygon, Polygon, Position } from "geojson";

// Whether a [longitude, latitude] point is inside a Polygon or MultiPolygon.
// "Ray casting": go east from the point and count the edges you cross; an odd count
// means inside. Counting the edges of every ring together (outer edges, holes and
// separate islands) handles holes and islands too: a point in a hole crosses one more
// edge, so it comes out even (outside). Works whichever way the rings wind.
// Treats degrees as a flat grid, which is fine at city scale, where edges are short.
// A point exactly on an edge may count either way.
export function isPointInShape(point: Position, shape: Polygon | MultiPolygon): boolean {
  const [pointLongitude, pointLatitude] = point;
  const polygons = shape.type === "Polygon" ? [shape.coordinates] : shape.coordinates;
  let crossedEdgeCount = 0;

  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (let index = 1; index < ring.length; index++) {
        const [startLongitude, startLatitude] = ring[index - 1];
        const [endLongitude, endLatitude] = ring[index];
        // Only edges that span the point's latitude (one end above, one not) can be crossed.
        if (startLatitude > pointLatitude === endLatitude > pointLatitude) continue;
        // Where the edge is at the point's latitude.
        const edgeLongitudeAtPoint =
          startLongitude +
          ((pointLatitude - startLatitude) * (endLongitude - startLongitude)) /
            (endLatitude - startLatitude);
        if (pointLongitude < edgeLongitudeAtPoint) crossedEdgeCount++;
      }
    }
  }
  return crossedEdgeCount % 2 === 1;
}
