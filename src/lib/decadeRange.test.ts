import { describe, expect, it } from "vitest";
import { DECADES } from "../types/place";
import {
  LAST_BOUNDARY_POSITION,
  boundaryPositionsToDecadeRange,
  clampEndBoundaryPosition,
  clampStartBoundaryPosition,
  decadeRangeToBoundaryPositions,
  formatDecadeRangeLabel,
  formatShortDecadeName,
  getDecadeBoundaryYears,
  getDecadeStartYear,
  isDecadeRangeActive,
} from "./decadeRange";

const firstDecade = DECADES[0];
const lastDecade = DECADES[DECADES.length - 1];

describe("getDecadeStartYear", () => {
  it("returns the year a decade starts", () => {
    expect(getDecadeStartYear("1970s")).toBe(1970);
  });

  it("works for decades after 2000", () => {
    expect(getDecadeStartYear("2000s")).toBe(2000);
  });
});

describe("getDecadeBoundaryYears", () => {
  it("has one boundary per decade plus one at the end", () => {
    expect(getDecadeBoundaryYears()).toHaveLength(DECADES.length + 1);
  });

  it("starts at the first decade's start year", () => {
    expect(getDecadeBoundaryYears()[0]).toBe(getDecadeStartYear(firstDecade));
  });

  it("ends ten years after the last decade starts", () => {
    const boundaryYears = getDecadeBoundaryYears();
    expect(boundaryYears[boundaryYears.length - 1]).toBe(getDecadeStartYear(lastDecade) + 10);
  });

  it("steps ten years from each boundary to the next", () => {
    const boundaryYears = getDecadeBoundaryYears();
    for (let boundaryPosition = 1; boundaryPosition < boundaryYears.length; boundaryPosition++) {
      expect(boundaryYears[boundaryPosition] - boundaryYears[boundaryPosition - 1]).toBe(10);
    }
  });
});

describe("decadeRangeToBoundaryPositions", () => {
  it("puts the end on the boundary after the end decade", () => {
    // 1970s is DECADES[5] in "1920s"…"2020s", so 1970s–1980s spans boundaries 5 to 7.
    const startPosition = DECADES.indexOf("1970s");
    expect(decadeRangeToBoundaryPositions("1970s", "1980s")).toEqual({
      startBoundaryPosition: startPosition,
      endBoundaryPosition: startPosition + 2,
    });
  });

  it("spans exactly one gap for a single decade", () => {
    const { startBoundaryPosition, endBoundaryPosition } = decadeRangeToBoundaryPositions(
      "1960s",
      "1960s",
    );
    expect(endBoundaryPosition - startBoundaryPosition).toBe(1);
  });

  it("spans the whole line for first to last decade", () => {
    expect(decadeRangeToBoundaryPositions(firstDecade, lastDecade)).toEqual({
      startBoundaryPosition: 0,
      endBoundaryPosition: LAST_BOUNDARY_POSITION,
    });
  });
});

describe("boundaryPositionsToDecadeRange", () => {
  it("turns boundaries back into the decades between them", () => {
    const startPosition = DECADES.indexOf("1970s");
    expect(boundaryPositionsToDecadeRange(startPosition, startPosition + 2)).toEqual({
      startDecade: "1970s",
      endDecade: "1980s",
    });
  });

  it("gives the same decade twice for a one-decade gap", () => {
    expect(boundaryPositionsToDecadeRange(0, 1)).toEqual({
      startDecade: firstDecade,
      endDecade: firstDecade,
    });
  });

  it("gives the last decade for a gap ending at the last boundary", () => {
    expect(
      boundaryPositionsToDecadeRange(LAST_BOUNDARY_POSITION - 1, LAST_BOUNDARY_POSITION),
    ).toEqual({ startDecade: lastDecade, endDecade: lastDecade });
  });

  it("round-trips every single-decade range", () => {
    for (const decade of DECADES) {
      const { startBoundaryPosition, endBoundaryPosition } = decadeRangeToBoundaryPositions(
        decade,
        decade,
      );
      expect(boundaryPositionsToDecadeRange(startBoundaryPosition, endBoundaryPosition)).toEqual({
        startDecade: decade,
        endDecade: decade,
      });
    }
  });
});

describe("clampStartBoundaryPosition", () => {
  it("allows a move that keeps a decade between the dots", () => {
    expect(clampStartBoundaryPosition(3, 7)).toBe(3);
  });

  // Boundary: one decade apart is the closest the dots may be.
  it("stops one decade before the end dot", () => {
    expect(clampStartBoundaryPosition(7, 7)).toBe(6);
  });

  it("never passes the end dot", () => {
    expect(clampStartBoundaryPosition(10, 7)).toBe(6);
  });

  it("never goes before the first boundary", () => {
    expect(clampStartBoundaryPosition(-1, 7)).toBe(0);
  });
});

describe("clampEndBoundaryPosition", () => {
  it("allows a move that keeps a decade between the dots", () => {
    expect(clampEndBoundaryPosition(9, 5)).toBe(9);
  });

  it("stops one decade after the start dot", () => {
    expect(clampEndBoundaryPosition(5, 5)).toBe(6);
  });

  it("never passes the start dot", () => {
    expect(clampEndBoundaryPosition(2, 5)).toBe(6);
  });

  it("never goes past the last boundary", () => {
    expect(clampEndBoundaryPosition(LAST_BOUNDARY_POSITION + 1, 5)).toBe(LAST_BOUNDARY_POSITION);
  });
});

describe("formatDecadeRangeLabel", () => {
  it("shows one decade on its own", () => {
    expect(formatDecadeRangeLabel("1970s", "1970s")).toBe("1970s");
  });

  it("shows several decades as a span", () => {
    expect(formatDecadeRangeLabel("1970s", "1980s")).toBe("1970s – 1980s");
  });

  it("shows the full span from first to last decade", () => {
    expect(formatDecadeRangeLabel(firstDecade, lastDecade)).toBe(`${firstDecade} – ${lastDecade}`);
  });
});

describe("formatShortDecadeName", () => {
  it("drops the century", () => {
    expect(formatShortDecadeName("1970s")).toBe("70s");
  });

  it("keeps the leading zero for the 2000s", () => {
    expect(formatShortDecadeName("2000s")).toBe("00s");
  });
});

describe("isDecadeRangeActive", () => {
  it("is not active for the full range of decades", () => {
    expect(isDecadeRangeActive(firstDecade, lastDecade)).toBe(false);
  });

  it("is active when only the start is narrowed", () => {
    expect(isDecadeRangeActive("1960s", lastDecade)).toBe(true);
  });

  it("is active when only the end is narrowed", () => {
    expect(isDecadeRangeActive(firstDecade, "1990s")).toBe(true);
  });

  it("is active when both ends are narrowed", () => {
    expect(isDecadeRangeActive("1970s", "1980s")).toBe(true);
  });
});
