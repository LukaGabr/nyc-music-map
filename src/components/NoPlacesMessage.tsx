interface NoPlacesMessageProps {
  searchQuery: string;
  someFilterIsActive: boolean;
  onClearSearch: () => void;
  onClearFilters: () => void;
}

// Shown instead of the places when nothing matches, with buttons to undo what hides them.
function NoPlacesMessage({
  searchQuery,
  someFilterIsActive,
  onClearSearch,
  onClearFilters,
}: NoPlacesMessageProps) {
  // The message names what's hiding the places: the search text, the filters, or both.
  // (Without this, a filter with no matches would read: No places match "".)
  const trimmedSearchQuery = searchQuery.trim();
  const message =
    trimmedSearchQuery === ""
      ? "No places match the selected filters."
      : `No places match “${trimmedSearchQuery}”${
          someFilterIsActive ? " in the selected filters" : ""
        }.`;
  const searchHasText = searchQuery !== "";

  return (
    <div className="sidebar__empty-state">
      <p className="sidebar__empty-message">{message}</p>
      {(searchHasText || someFilterIsActive) && (
        <div className="sidebar__empty-actions">
          {searchHasText && (
            <button type="button" className="sidebar__action-button" onClick={onClearSearch}>
              Clear search
            </button>
          )}
          {someFilterIsActive && (
            <button type="button" className="sidebar__action-button" onClick={onClearFilters}>
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default NoPlacesMessage;
