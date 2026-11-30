import { GENRE_LABELS, GENRES, type Genre } from "../types/place";
import FilterDropdown, { type FilterOption } from "./FilterDropdown";

// The genre checkboxes, built once when this file loads (not on every render), in
// GENRES order. No color, so FilterDropdown shows no dot.
const GENRE_OPTIONS: readonly FilterOption<Genre>[] = GENRES.map((genre) => ({
  value: genre,
  label: GENRE_LABELS[genre],
}));

interface GenreFilterProps {
  selectedGenres: Genre[];
  onSelectedGenresChange: (selectedGenres: Genre[]) => void;
}

// The Genre filter: a FilterDropdown filled with the genres.
function GenreFilter({ selectedGenres, onSelectedGenresChange }: GenreFilterProps) {
  return (
    <FilterDropdown
      label="Genre"
      legend="Show places in these genres"
      options={GENRE_OPTIONS}
      selectedValues={selectedGenres}
      onSelectedValuesChange={onSelectedGenresChange}
      allText="All genres"
      pluralNoun="genres"
    />
  );
}

export default GenreFilter;
