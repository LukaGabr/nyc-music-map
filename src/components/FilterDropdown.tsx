import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { formatFilterSummary } from "../lib/formatFilterSummary";
import "./FilterDropdown.css";

// One choice in the dropdown. color is optional: when given, a small dot in that color
// is shown before the label (e.g. a category's pin color).
export interface FilterOption<Value extends string> {
  value: Value;
  label: string;
  color?: string;
}

interface FilterDropdownProps<Value extends string> {
  // Name of the filter, only read by screen readers, e.g. "Category".
  label: string;
  // Read by screen readers for the group of checkboxes, e.g. "Show places in these categories".
  legend: string;
  // The checkboxes, in the order they are shown.
  options: readonly FilterOption<Value>[];
  selectedValues: readonly Value[];
  onSelectedValuesChange: (nextSelectedValues: Value[]) => void;
  // Button text when nothing is selected, e.g. "All categories".
  allText: string;
  // Button text noun when several are selected, e.g. "categories" → "2 categories".
  pluralNoun: string;
}

// A multi-select dropdown for any filter (categories, genres, neighborhoods).
// <Value extends string> is a "type parameter": each use fills it in (PlaceCategory,
// Genre, ...), so selectedValues and the change callback are checked against the right
// list. It's limited to strings because every value doubles as the row's React key.
//
// A "controlled" component: the parent owns which values are selected. The only state
// kept here is whether the popover is open, because nothing else needs to know that.
function FilterDropdown<Value extends string>({
  label,
  legend,
  options,
  selectedValues,
  onSelectedValuesChange,
  allText,
  pluralNoun,
}: FilterDropdownProps<Value>) {
  const [isOpen, setIsOpen] = useState(false);
  const labelId = useId();
  const triggerId = useId();
  const popoverId = useId();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // A click (or tap) anywhere outside the dropdown closes the popover. The listener only
  // exists while the popover is open, and is removed again when it closes.
  // "pointerdown" instead of "click": it fires for mouse, touch and pen, and before
  // focus moves, so the popover is already closing as the other element is pressed.
  useEffect(() => {
    if (!isOpen) return;
    const closeOnPointerDownOutside = (event: PointerEvent) => {
      const pressedInsideDropdown =
        event.target instanceof Node && dropdownRef.current?.contains(event.target);
      if (!pressedInsideDropdown) setIsOpen(false);
    };
    document.addEventListener("pointerdown", closeOnPointerDownOutside);
    return () => document.removeEventListener("pointerdown", closeOnPointerDownOutside);
  }, [isOpen]);

  // Esc closes the popover and puts focus back on the trigger, so keyboard users don't
  // lose their place. preventDefault() marks the key press as handled, so the place
  // card's Esc listener ignores it: one Esc closes only the innermost thing.
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !isOpen) return;
    event.preventDefault();
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  // Tabbing out of the dropdown closes the popover, so it doesn't stay open on top of
  // the place list. React's onBlur on a wrapper fires whenever focus leaves any element
  // inside it; relatedTarget is the element receiving focus next.
  // We only close when focus clearly went to another element outside the dropdown.
  // relatedTarget is null when focus goes "nowhere", e.g. clicking a checkbox's label in
  // Safari, which doesn't focus checkboxes on click; closing then would swallow that
  // click. Clicks outside are already handled by the pointerdown listener above.
  // For the same reason, focus moving to a focusable container AROUND the dropdown
  // (e.g. the sidebar's filters group, tabIndex -1) doesn't count: that's the browser
  // falling back to the nearest focusable ancestor of the label that was pressed.
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextFocusedElement = event.relatedTarget;
    const focusMovedOutsideDropdown =
      nextFocusedElement instanceof Node &&
      !event.currentTarget.contains(nextFocusedElement) &&
      !nextFocusedElement.contains(event.currentTarget);
    if (focusMovedOutsideDropdown) setIsOpen(false);
  };

  // Rebuilt from the options each time, so the selection always stays in the same
  // order as the checkboxes, and a value can never end up in it twice.
  const toggleValue = (toggledValue: Value, isChecked: boolean) => {
    const nextSelectedValues = options
      .filter((option) =>
        option.value === toggledValue ? isChecked : selectedValues.includes(option.value),
      )
      .map((option) => option.value);
    onSelectedValuesChange(nextSelectedValues);
  };

  const selectedLabels = options
    .filter((option) => selectedValues.includes(option.value))
    .map((option) => option.label);
  const triggerText = formatFilterSummary(selectedLabels, allText, pluralNoun);

  return (
    // onKeyDown and onBlur on the wrapper hear events from the trigger and every checkbox.
    <div
      ref={dropdownRef}
      className="filter-dropdown"
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <span id={labelId} className="filter-dropdown__label">
        {label}
      </span>

      {/* Its name is the label + its own text, e.g. "Category, All categories".
          aria-expanded says whether the popover is open; aria-controls says which
          element it opens. */}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className="filter-dropdown__trigger"
        aria-labelledby={`${labelId} ${triggerId}`}
        aria-expanded={isOpen}
        aria-controls={popoverId}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
      >
        <span>{triggerText}</span>
        <svg
          className="filter-dropdown__chevron"
          viewBox="0 0 24 24"
          width="16"
          height="16"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>

      {/* Always in the page, just hidden when closed, so aria-controls always points at
          a real element. It comes right after the trigger, so Tab moves into it. */}
      <div id={popoverId} className="filter-dropdown__popover" hidden={!isOpen}>
        <fieldset className="filter-dropdown__options">
          <legend className="visually-hidden">{legend}</legend>
          {options.map((option) => (
            // Wrapping the input in its <label> makes the whole row clickable and gives
            // the checkbox its name.
            <label key={option.value} className="filter-dropdown__option">
              <input
                type="checkbox"
                className="filter-dropdown__checkbox"
                checked={selectedValues.includes(option.value)}
                onChange={(event) => toggleValue(option.value, event.target.checked)}
              />
              {option.color !== undefined && (
                <span
                  className="filter-dropdown__dot"
                  style={{ backgroundColor: option.color }}
                  aria-hidden="true"
                />
              )}
              {option.label}
            </label>
          ))}
        </fieldset>
      </div>
    </div>
  );
}

export default FilterDropdown;
