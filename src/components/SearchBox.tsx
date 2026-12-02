import { useId, useRef, type KeyboardEvent, type RefObject } from "react";
import "./SearchBox.css";

interface SearchBoxProps {
  query: string;
  onQueryChange: (query: string) => void;
  // Optional: lets the parent focus the input (the sidebar's "Clear search" does).
  inputRef?: RefObject<HTMLInputElement | null>;
}

// A "controlled" input: React state (in App) holds the text, the input only displays it
// and reports every change. So App always knows the current query.
function SearchBox({ query, onQueryChange, inputRef: parentInputRef }: SearchBoxProps) {
  const inputId = useId();
  // Uses the parent's ref when given, otherwise its own (useRef always runs, so the
  // hooks stay in the same order every render).
  const ownInputRef = useRef<HTMLInputElement>(null);
  const inputRef = parentInputRef ?? ownInputRef;

  // Clearing also puts focus back in the input: the clear button disappears once the
  // text is gone, and focus would otherwise drop to the top of the page.
  const clearQuery = () => {
    onQueryChange("");
    inputRef.current?.focus();
  };

  // Esc clears the text, but only if there is text. preventDefault() does two things:
  // it stops the browser's own Esc-clearing of search inputs (we already did it), and it
  // marks the key as "handled", so the details card's Esc listener ignores this press.
  // One Esc = one action, innermost first: the first press clears the search, the next
  // one (with an empty input) closes the card.
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Escape" || query === "") return;
    event.preventDefault();
    clearQuery();
  };

  return (
    <div className="search-box" role="search">
      {/* Hidden visually, but read by screen readers; a placeholder is not a label. */}
      <label htmlFor={inputId} className="visually-hidden">
        Search places by artist, place or album
      </label>
      <svg
        className="search-box__icon"
        viewBox="0 0 24 24"
        width="20"
        height="20"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        ref={inputRef}
        id={inputId}
        className="search-box__input"
        type="search"
        placeholder="Artist, place or album"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
      />
      {query !== "" && (
        <button
          type="button"
          className="search-box__clear-button"
          aria-label="Clear search"
          onClick={clearQuery}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default SearchBox;
