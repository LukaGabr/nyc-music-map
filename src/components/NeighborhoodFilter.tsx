import { NEIGHBORHOOD_LABELS, NEIGHBORHOODS, type Neighborhood } from "../types/place";
import FilterDropdown, { type FilterOption } from "./FilterDropdown";

// The neighborhood checkboxes, built once when this file loads (not on every render).
// Sorted alphabetically by label, not in NEIGHBORHOODS' official-code order, so people
// can scan for a name. (.map() makes a new array, so sorting it leaves NEIGHBORHOODS
// as it is.) No color, so FilterDropdown shows no dot.
const NEIGHBORHOOD_OPTIONS: readonly FilterOption<Neighborhood>[] = NEIGHBORHOODS.map(
  (neighborhood) => ({
    value: neighborhood,
    label: NEIGHBORHOOD_LABELS[neighborhood],
  }),
).sort((firstOption, secondOption) => firstOption.label.localeCompare(secondOption.label, "en"));

interface NeighborhoodFilterProps {
  selectedNeighborhoods: Neighborhood[];
  onSelectedNeighborhoodsChange: (selectedNeighborhoods: Neighborhood[]) => void;
}

// The Neighborhood filter: a FilterDropdown filled with the official neighborhoods.
function NeighborhoodFilter({
  selectedNeighborhoods,
  onSelectedNeighborhoodsChange,
}: NeighborhoodFilterProps) {
  return (
    <FilterDropdown
      label="Neighborhood"
      legend="Show places in these neighborhoods"
      options={NEIGHBORHOOD_OPTIONS}
      selectedValues={selectedNeighborhoods}
      onSelectedValuesChange={onSelectedNeighborhoodsChange}
      allText="All neighborhoods"
      pluralNoun="neighborhoods"
    />
  );
}

export default NeighborhoodFilter;
