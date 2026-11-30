import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { CATEGORY_COLORS } from "../theme";
import { CATEGORY_LABELS, PLACE_CATEGORIES, type PlaceCategory } from "../types/place";
import "./CategoryFilter.css";

interface CategoryFilterProps {
  selectedCategories: PlaceCategory[];
  onSelectedCategoriesChange: (selectedCategories: PlaceCategory[]) => void;
}

// A "controlled" component: App owns which categories are selected. The only state
// kept here is whether the popover is open, because nothing else needs to know that.
function CategoryFilter({ selectedCategories, onSelectedCategoriesChange }: CategoryFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const labelId = useId();
  const triggerId = useId();
  const popoverId = useId();
  const filterRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // A click (or tap) anywhere outside the filter closes the popover. The listener only
  // exists while the popover is open, and is removed again when it closes.
  // "pointerdown" instead of "click": it fires for mouse, touch and pen, and before
  // focus moves, so the popover is already closing as the other element is pressed.
  useEffect(() => {
    if (!isOpen) return;
    const closeOnPointerDownOutside = (event: PointerEvent) => {
      const pressedInsideFilter =
        event.target instanceof Node && filterRef.current?.contains(event.target);
      if (!pressedInsideFilter) setIsOpen(false);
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

  // Tabbing out of the filter closes the popover, so it doesn't stay open on top of the
  // place list. React's onBlur on a wrapper fires whenever focus leaves any element
  // inside it; relatedTarget is the element receiving focus next.
  // We only close when focus clearly went to another element outside the filter.
  // relatedTarget is null when focus goes "nowhere", e.g. clicking a checkbox's label in
  // Safari, which doesn't focus checkboxes on click; closing then would swallow that
  // click. Clicks outside are already handled by the pointerdown listener above.
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextFocusedElement = event.relatedTarget;
    const focusMovedOutsideFilter =
      nextFocusedElement instanceof Node && !event.currentTarget.contains(nextFocusedElement);
    if (focusMovedOutsideFilter) setIsOpen(false);
  };

  // Rebuilt from PLACE_CATEGORIES each time, so the selection always stays in the same
  // order as the checkboxes, and a category can never end up in it twice.
  const toggleCategory = (toggledCategory: PlaceCategory, isChecked: boolean) => {
    const nextSelectedCategories = PLACE_CATEGORIES.filter((category) =>
      category === toggledCategory ? isChecked : selectedCategories.includes(category),
    );
    onSelectedCategoriesChange(nextSelectedCategories);
  };

  const triggerText =
    selectedCategories.length === 0
      ? "All places"
      : selectedCategories.length === 1
        ? CATEGORY_LABELS[selectedCategories[0]]
        : `${selectedCategories.length} categories`;

  return (
    // onKeyDown and onBlur on the wrapper hear events from the trigger and every checkbox.
    <div ref={filterRef} className="category-filter" onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <span id={labelId} className="category-filter__label">
        Category
      </span>

      {/* Its name is "Category" + its own text, e.g. "Category, All places".
          aria-expanded says whether the popover is open; aria-controls says which
          element it opens. */}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className="category-filter__trigger"
        aria-labelledby={`${labelId} ${triggerId}`}
        aria-expanded={isOpen}
        aria-controls={popoverId}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
      >
        <span>{triggerText}</span>
        <svg
          className="category-filter__chevron"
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
      <div id={popoverId} className="category-filter__popover" hidden={!isOpen}>
        <fieldset className="category-filter__options">
          <legend className="visually-hidden">Show places in these categories</legend>
          {PLACE_CATEGORIES.map((category) => (
            // Wrapping the input in its <label> makes the whole row clickable and gives
            // the checkbox its name.
            <label key={category} className="category-filter__option">
              <input
                type="checkbox"
                className="category-filter__checkbox"
                checked={selectedCategories.includes(category)}
                onChange={(event) => toggleCategory(category, event.target.checked)}
              />
              <span
                className="category-filter__dot"
                style={{ backgroundColor: CATEGORY_COLORS[category] }}
                aria-hidden="true"
              />
              {CATEGORY_LABELS[category]}
            </label>
          ))}
        </fieldset>
      </div>
    </div>
  );
}

export default CategoryFilter;
