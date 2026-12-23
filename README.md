# NYC Music Map

An interactive map of New York City's music history: venues, studios, album locations and historic spots.

Work in progress.

## Neighborhood boundaries

`src/data/neighborhoodBoundaries.geojson` holds the shape of every neighborhood in
`NEIGHBORHOODS` (`src/types/place.ts`). It comes from NYC Open Data's
[2020 Neighborhood Tabulation Areas (NTAs)](https://data.cityofnewyork.us/City-Government/2020-Neighborhood-Tabulation-Areas-NTAs-/9nt8-h7nd)
(Export → GeoJSON). Keep only our neighborhoods, keep only their name, and simplify to
about 2 m:

```sh
npx mapshaper@0.8.17 nta2020.geojson \
  -filter '["SoHo-Little Italy-Hudson Square","Greenwich Village","West Village","Lower East Side","East Village","Central Park"].includes(ntaname)' \
  -filter-fields ntaname \
  -rename-fields name=ntaname \
  -simplify interval=2 keep-shapes \
  -o format=geojson precision=0.000001 src/data/neighborhoodBoundaries.geojson
```

When you add a neighborhood, add its official NTA name to both `NEIGHBORHOODS` and the
filter list above, then re-run. `src/data/neighborhoodBoundaries.test.ts` fails if the
two lists drift apart.

mapshaper prints "8 intersections could not be repaired": those are tiny slivers in the
official data, where two neighbors' copies of the same border (e.g. the Bowery) cross.
Simplifying snaps them onto one shared line, so the output has no crossings.

## Borough boundaries

`src/data/boroughBoundaries.geojson` holds the shape of each of the five boroughs, with
the names used in `BOROUGHS` (`src/types/place.ts`). It comes from NYC Open Data's
[Borough Boundaries](https://data.cityofnewyork.us/d/gthc-hcne) (id `gthc-hcne`, clipped
to the shoreline; version 26c at the time of writing). Not to be confused with
"Borough Boundaries (water areas included)". Export → GeoJSON, then keep only the name
(renaming "Bronx" to our "The Bronx") and simplify to about 1 m, gentler than the
neighborhoods, so piers and coastlines stay smooth up close:

```sh
npx mapshaper@0.8.17 boroughs.geojson \
  -each 'name = boroname === "Bronx" ? "The Bronx" : boroname' \
  -filter-fields name \
  -simplify interval=1 keep-shapes \
  -o format=geojson precision=0.000001 src/data/boroughBoundaries.geojson
```

mapshaper prints "61 intersections could not be repaired": the official data already
has 73 crossing edges (`mapshaper boroughs.geojson -check-geometry`); simplifying
removes some but not all.

## City outline

`src/data/cityOutline.geojson` is the outline of the whole city: the same borough
download as above, dissolved into one shape with no borders between boroughs (used as
the hole in the fog outside NYC). Simplified to about 3 m, coarser than the boroughs, to
keep the file small: it still looks smooth at street zoom.

```sh
npx mapshaper@0.8.17 boroughs.geojson \
  -dissolve \
  -simplify interval=3 keep-shapes \
  -each 'name = "New York City"' \
  -o format=geojson precision=0.000001 src/data/cityOutline.geojson
```

Always regenerate this file and `boroughBoundaries.geojson` together, from the same
download, so the two never come from different versions of the data.

Dissolving also removes the crossing edges the boroughs had (they were all on borders
between boroughs). The one hole left, on the Hudson near Pier 57, is water in the
official Manhattan shape. Don't simplify to 2 m (it leaves 2 crossing edges) or round
coordinates further than `precision=0.000001` (that adds some).
