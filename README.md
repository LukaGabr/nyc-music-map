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
  -filter '["SoHo-Little Italy-Hudson Square","Greenwich Village","West Village","Lower East Side","East Village"].includes(ntaname)' \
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
