import { useId } from "react";
import {
  LAST_BOUNDARY_POSITION,
  boundaryPositionsToDecadeRange,
  clampEndBoundaryPosition,
  clampStartBoundaryPosition,
  decadeRangeToBoundaryPositions,
  formatDecadeRangeLabel,
  formatShortDecadeName,
  getDecadeBoundaryYears,
} from "../lib/decadeRange";
import { DECADES, type Decade } from "../types/place";
import "./DecadeRangeSlider.css";

// The tick years, worked out once when this file loads.
const DECADE_BOUNDARY_YEARS = getDecadeBoundaryYears();

// Where a boundary sits along the line, as a CSS percentage ("0%" … "100%").
// Also used for points between boundaries (e.g. 5.5 = the middle of the 1970s gap).
function boundaryPositionToPercentage(boundaryPosition: number): string {
  return `${(boundaryPosition / LAST_BOUNDARY_POSITION) * 100}%`;
}

interface DecadeRangeSliderProps {
  // Both included, like filterByDecadeRange: 1970s–1980s means those two decades.
  startDecade: Decade;
  endDecade: Decade;
  onDecadeRangeChange: (startDecade: Decade, endDecade: Decade) => void;
}

// A two-dot slider for picking a span of decades. "Controlled", like FilterDropdown:
// the parent owns the decades; this component only shows them and reports changes.
//
// Built from two native range inputs stacked on top of each other, so the browser
// provides dragging, keyboard support (arrows, Home, End) and screen reader support.
// Their own tracks are hidden and ignore clicks; only the dots catch them. The line,
// ticks and decade names behind them are plain elements, hidden from screen readers,
// because the inputs already announce everything.
function DecadeRangeSlider({
  startDecade,
  endDecade,
  onDecadeRangeChange,
}: DecadeRangeSliderProps) {
  const labelId = useId();
  const { startBoundaryPosition, endBoundaryPosition } = decadeRangeToBoundaryPositions(
    startDecade,
    endDecade,
  );

  // Each dot asks to move; the clamp keeps it at least one decade from the other dot.
  // If the clamped position is where the dot already is, the decades don't change, and
  // React puts the input back where it was (it's a controlled input), so it never crosses.
  const changeStartBoundaryPosition = (requestedPosition: number) => {
    const nextStartBoundaryPosition = clampStartBoundaryPosition(
      requestedPosition,
      endBoundaryPosition,
    );
    const nextDecadeRange = boundaryPositionsToDecadeRange(
      nextStartBoundaryPosition,
      endBoundaryPosition,
    );
    onDecadeRangeChange(nextDecadeRange.startDecade, nextDecadeRange.endDecade);
  };

  const changeEndBoundaryPosition = (requestedPosition: number) => {
    const nextEndBoundaryPosition = clampEndBoundaryPosition(
      requestedPosition,
      startBoundaryPosition,
    );
    const nextDecadeRange = boundaryPositionsToDecadeRange(
      startBoundaryPosition,
      nextEndBoundaryPosition,
    );
    onDecadeRangeChange(nextDecadeRange.startDecade, nextDecadeRange.endDecade);
  };

  const isBoundaryInRange = (boundaryPosition: number) =>
    boundaryPosition >= startBoundaryPosition && boundaryPosition <= endBoundaryPosition;
  const isDecadeInRange = (decadePosition: number) =>
    decadePosition >= startBoundaryPosition && decadePosition < endBoundaryPosition;

  return (
    <div className="decade-range-slider" role="group" aria-labelledby={labelId}>
      <div className="decade-range-slider__header">
        <span id={labelId} className="decade-range-slider__label">
          Decade
        </span>
        <span className="decade-range-slider__value">
          {formatDecadeRangeLabel(startDecade, endDecade)}
        </span>
      </div>

      <div className="decade-range-slider__control">
        {/* The drawn line: gray all along, bold black between the dots. */}
        <div className="decade-range-slider__track" aria-hidden="true">
          <div className="decade-range-slider__line" />
          <div
            className="decade-range-slider__selected-line"
            style={{
              left: boundaryPositionToPercentage(startBoundaryPosition),
              width: boundaryPositionToPercentage(endBoundaryPosition - startBoundaryPosition),
            }}
          />
          {DECADE_BOUNDARY_YEARS.map((boundaryYear, boundaryPosition) => (
            <span
              key={boundaryYear}
              className="decade-range-slider__tick"
              data-in-range={isBoundaryInRange(boundaryPosition)}
              style={{ left: boundaryPositionToPercentage(boundaryPosition) }}
            />
          ))}
        </div>

        {/* Each dot announces the decade it includes ("Latest decade, 1980s"), not the
            boundary year it sits on (1990), which would suggest the 1990s are included. */}
        <input
          type="range"
          className="decade-range-slider__input"
          min={0}
          max={LAST_BOUNDARY_POSITION}
          step={1}
          value={startBoundaryPosition}
          aria-label="Earliest decade"
          aria-valuetext={startDecade}
          onChange={(event) => changeStartBoundaryPosition(Number(event.target.value))}
        />
        <input
          type="range"
          className="decade-range-slider__input"
          min={0}
          max={LAST_BOUNDARY_POSITION}
          step={1}
          value={endBoundaryPosition}
          aria-label="Latest decade"
          aria-valuetext={endDecade}
          onChange={(event) => changeEndBoundaryPosition(Number(event.target.value))}
        />
      </div>

      {/* Short decade names, each centered in its own gap between two ticks. */}
      <div className="decade-range-slider__decade-names" aria-hidden="true">
        {DECADES.map((decade, decadePosition) => (
          <span
            key={decade}
            className="decade-range-slider__decade-name"
            data-in-range={isDecadeInRange(decadePosition)}
            style={{ left: boundaryPositionToPercentage(decadePosition + 0.5) }}
          >
            {formatShortDecadeName(decade)}
          </span>
        ))}
      </div>
    </div>
  );
}

export default DecadeRangeSlider;
