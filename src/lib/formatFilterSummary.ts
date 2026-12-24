// The short text on a filter's button, summing up what is selected:
//   no labels   → allText              ("All categories")
//   one label   → that label           ("Studio")
//   several     → "<count> <pluralNoun>" ("2 categories")
// Takes display labels, not raw values, so it works for any filter (categories,
// genres, decades) without knowing how each one turns values into labels.
export function formatFilterSummary(
  selectedLabels: readonly string[],
  allText: string,
  pluralNoun: string,
): string {
  if (selectedLabels.length === 0) return allText;
  if (selectedLabels.length === 1) return selectedLabels[0];
  return `${selectedLabels.length} ${pluralNoun}`;
}
