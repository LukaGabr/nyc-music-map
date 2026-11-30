import { describe, expect, it } from "vitest";
import { formatFilterSummary } from "./formatFilterSummary";

describe("formatFilterSummary", () => {
  it("shows the 'all' text when nothing is selected", () => {
    expect(formatFilterSummary([], "All places", "categories")).toBe("All places");
  });

  it("shows the label itself when exactly one is selected", () => {
    expect(formatFilterSummary(["Studio"], "All places", "categories")).toBe("Studio");
  });

  // Boundary: two is the first count that switches from a label to a number.
  it("shows the count and noun when two are selected", () => {
    expect(formatFilterSummary(["Studio", "Venue"], "All places", "categories")).toBe(
      "2 categories",
    );
  });

  it("shows the count and noun when many are selected", () => {
    // Arrange
    const selectedLabels = ["Album location", "Venue", "Historic spot", "Studio", "Residence"];

    // Act
    const summary = formatFilterSummary(selectedLabels, "All places", "categories");

    // Assert
    expect(summary).toBe("5 categories");
  });

  it("uses whatever 'all' text and noun it is given", () => {
    expect(formatFilterSummary([], "All genres", "genres")).toBe("All genres");
    expect(formatFilterSummary(["Jazz", "Punk", "Soul"], "All genres", "genres")).toBe("3 genres");
  });

  it("does not change the labels it is given", () => {
    // Arrange
    const selectedLabels = ["Studio", "Venue"];
    const selectedLabelsBefore = [...selectedLabels];

    // Act
    formatFilterSummary(selectedLabels, "All places", "categories");

    // Assert
    expect(selectedLabels).toEqual(selectedLabelsBefore);
  });
});
