import { DECADES, type Decade } from "../types/place";

// Helpers for the decade range slider. The slider's line has a tick at every decade
// BOUNDARY: the start of each decade, plus one at the very end. For "1920s"…"2020s"
// that's 1920, 1930 … 2030. "Boundary positions" number those ticks 0, 1, 2 …, and a
// range runs from one boundary to a later one: boundaries 5 and 7 = the 1970s and 1980s.

// The last boundary position (the tick after the last decade).
export const LAST_BOUNDARY_POSITION = DECADES.length;

// The full span of decades: where the decade slider starts, what Clear filters resets
// to, and what counts as "no decade filter". Taken from the list, so adding a decade
// updates all three.
export const FIRST_DECADE: Decade = DECADES[0];
export const LAST_DECADE: Decade = DECADES[DECADES.length - 1];

// "1970s" → 1970.
export function getDecadeStartYear(decade: Decade): number {
  return Number.parseInt(decade, 10);
}

// The year at every boundary: each decade's start year, then the year after the last
// decade ends (2020s → 2030). Built from DECADES, so adding a decade updates the slider.
export function getDecadeBoundaryYears(): number[] {
  const decadeStartYears = DECADES.map(getDecadeStartYear);
  const lastDecadeStartYear = decadeStartYears[decadeStartYears.length - 1];
  return [...decadeStartYears, lastDecadeStartYear + 10];
}

// Decades (both included) → boundary positions. The start sits on the start decade's
// own boundary; the end sits on the boundary AFTER the end decade.
// 1970s–1980s → { startBoundaryPosition: 5, endBoundaryPosition: 7 }.
export function decadeRangeToBoundaryPositions(
  startDecade: Decade,
  endDecade: Decade,
): { startBoundaryPosition: number; endBoundaryPosition: number } {
  return {
    startBoundaryPosition: DECADES.indexOf(startDecade),
    endBoundaryPosition: DECADES.indexOf(endDecade) + 1,
  };
}

// Boundary positions → decades (both included): the reverse of the function above.
// { 5, 7 } → 1970s–1980s.
export function boundaryPositionsToDecadeRange(
  startBoundaryPosition: number,
  endBoundaryPosition: number,
): { startDecade: Decade; endDecade: Decade } {
  return {
    startDecade: DECADES[startBoundaryPosition],
    endDecade: DECADES[endBoundaryPosition - 1],
  };
}

// Where the start dot may go when asked to move to requestedPosition: never before the
// first boundary, and always at least one decade before the end dot.
export function clampStartBoundaryPosition(
  requestedPosition: number,
  endBoundaryPosition: number,
): number {
  return Math.max(0, Math.min(requestedPosition, endBoundaryPosition - 1));
}

// Where the end dot may go: never past the last boundary, and always at least one decade
// after the start dot.
export function clampEndBoundaryPosition(
  requestedPosition: number,
  startBoundaryPosition: number,
): number {
  return Math.min(LAST_BOUNDARY_POSITION, Math.max(requestedPosition, startBoundaryPosition + 1));
}

// The chosen span, shown above the line: "1970s" for one decade, "1970s – 1980s" for several.
export function formatDecadeRangeLabel(startDecade: Decade, endDecade: Decade): string {
  return startDecade === endDecade ? startDecade : `${startDecade} – ${endDecade}`;
}

// The short name under the line: "1970s" → "70s", "2000s" → "00s".
export function formatShortDecadeName(decade: Decade): string {
  return decade.slice(2);
}

// True when the decade range actually filters something: when it's narrower than the
// full span of DECADES (first to last). The full span means "no decade filter".
export function isDecadeRangeActive(startDecade: Decade, endDecade: Decade): boolean {
  return startDecade !== FIRST_DECADE || endDecade !== LAST_DECADE;
}
