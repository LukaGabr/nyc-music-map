import { CATEGORY_COLORS } from "../theme";
import { CATEGORY_LABELS, PLACE_CATEGORIES, type PlaceCategory } from "../types/place";
import FilterDropdown, { type FilterOption } from "./FilterDropdown";

// One checkbox per category, built once when this file loads (not on every render),
// in PLACE_CATEGORIES order, each with its label and its pin color for the dot.
const CATEGORY_OPTIONS: readonly FilterOption<PlaceCategory>[] = PLACE_CATEGORIES.map(
  (category) => ({
    value: category,
    label: CATEGORY_LABELS[category],
    color: CATEGORY_COLORS[category],
  }),
);

interface CategoryFilterProps {
  selectedCategories: PlaceCategory[];
  onSelectedCategoriesChange: (selectedCategories: PlaceCategory[]) => void;
}

// The Category filter: a FilterDropdown filled with the place categories.
// Same props as before, so Sidebar and App don't change.
function CategoryFilter({ selectedCategories, onSelectedCategoriesChange }: CategoryFilterProps) {
  return (
    <FilterDropdown
      label="Category"
      legend="Show places in these categories"
      options={CATEGORY_OPTIONS}
      selectedValues={selectedCategories}
      onSelectedValuesChange={onSelectedCategoriesChange}
      allText="All categories"
      pluralNoun="categories"
    />
  );
}

export default CategoryFilter;
