import type { ReactNode, Ref } from "react";
import "./FilterPanel.css";

interface FilterPanelProps {
  // The row of dropdowns, so "Clear filters" can move the focus here.
  dropdownsRef: Ref<HTMLDivElement>;
  // The filter dropdowns, in the order they are shown.
  children: ReactNode;
}

// The filters on big screens, in a small panel over the map. Other screens show the same
// filters in the sidebar; CSS hides whichever isn't used.
function FilterPanel({ dropdownsRef, children }: FilterPanelProps) {
  return (
    <div className="filter-panel">
      <h2 className="filter-panel__title">Find your frequency.</h2>
      {/* tabIndex -1: not a Tab stop, but focusable from code (after Clear filters). */}
      <div
        ref={dropdownsRef}
        className="filter-panel__dropdowns"
        role="group"
        aria-label="Filters"
        tabIndex={-1}
      >
        {children}
      </div>
    </div>
  );
}

export default FilterPanel;
