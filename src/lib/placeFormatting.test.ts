import { describe, expect, it } from "vitest";
import { createTestPlace } from "../test/createTestPlace";
import {
  formatArtists,
  formatDecadeSpan,
  formatListNumber,
  formatPlaceCount,
  formatSourceName,
  formatStreetAddress,
  splitStoryIntoParagraphs,
} from "./placeFormatting";

describe("formatListNumber", () => {
  it("numbers the first item 01, not 00", () => {
    expect(formatListNumber(0)).toBe("01");
  });

  it("pads single-digit numbers with a leading zero", () => {
    expect(formatListNumber(8)).toBe("09");
  });

  // Boundary: the first number that needs no padding.
  it("shows the tenth item as 10", () => {
    expect(formatListNumber(9)).toBe("10");
  });

  it("grows to three digits for the hundredth item", () => {
    expect(formatListNumber(99)).toBe("100");
  });
});

describe("formatPlaceCount", () => {
  it("uses the singular for exactly one place", () => {
    expect(formatPlaceCount(1)).toBe("1 place");
  });

  it("uses the plural for several places", () => {
    expect(formatPlaceCount(5)).toBe("5 places");
  });

  it("uses the plural for zero places", () => {
    expect(formatPlaceCount(0)).toBe("0 places");
  });
});

describe("formatArtists", () => {
  it("returns null when there are no artists", () => {
    expect(formatArtists([])).toBeNull();
  });

  it("returns a single artist as-is", () => {
    expect(formatArtists(["Patti Smith"])).toBe("Patti Smith");
  });

  // Boundary: exactly the maximum (2 by default) shows everyone, with no "+0 more".
  it("lists all artists when there are exactly as many as the maximum", () => {
    expect(formatArtists(["Ramones", "Television"])).toBe("Ramones, Television");
  });

  // Boundary: one past the maximum is where "+N more" starts.
  it("adds '+1 more' when there is one artist over the maximum", () => {
    expect(formatArtists(["Ramones", "Television", "Blondie"])).toBe("Ramones, Television +1 more");
  });

  it("counts every hidden artist in '+N more'", () => {
    // Arrange
    const artists = ["Ramones", "Television", "Blondie", "Talking Heads", "Patti Smith"];

    // Act
    const formattedArtists = formatArtists(artists);

    // Assert
    expect(formattedArtists).toBe("Ramones, Television +3 more");
  });

  it("respects a custom maximum", () => {
    expect(formatArtists(["Ramones", "Television", "Blondie"], 1)).toBe("Ramones +2 more");
  });

  // Weird input: blank names in the data must not produce an empty string, because the
  // card only skips null values and would otherwise show a stray " · " separator.
  it("returns null when every artist name is blank", () => {
    expect(formatArtists(["", "   "])).toBeNull();
  });

  it("ignores blank artist names, including in the '+N more' count", () => {
    expect(formatArtists(["Ramones", "", "Television", "  ", "Blondie"])).toBe(
      "Ramones, Television +1 more",
    );
  });
});

describe("formatStreetAddress", () => {
  it("returns the part of the address before the first comma", () => {
    expect(formatStreetAddress("52 West 8th Street, New York, NY 10011")).toBe(
      "52 West 8th Street",
    );
  });

  it("returns the whole address when there is no comma", () => {
    expect(formatStreetAddress("315 Bowery")).toBe("315 Bowery");
  });

  it("trims surrounding spaces", () => {
    expect(formatStreetAddress("   315 Bowery   , New York")).toBe("315 Bowery");
  });

  it("returns null for an empty address", () => {
    expect(formatStreetAddress("")).toBeNull();
  });

  it("returns null for an address of only spaces", () => {
    expect(formatStreetAddress("    ")).toBeNull();
  });

  it("returns null when the address starts with a comma", () => {
    expect(formatStreetAddress(", New York, NY")).toBeNull();
  });
});

describe("formatDecadeSpan", () => {
  it("returns null when the place has no decades", () => {
    // Arrange
    const place = createTestPlace({ decades: [] });

    // Act & Assert
    expect(formatDecadeSpan(place)).toBeNull();
  });

  it("ends in 'today' for an open place that still matters in the latest decade", () => {
    const place = createTestPlace({ status: "open", decades: ["1970s", "1990s", "2020s"] });
    expect(formatDecadeSpan(place)).toBe("1970s → today");
  });

  it("ends in the last decade for an open place whose decades stop before the latest one", () => {
    const place = createTestPlace({ status: "open", decades: ["1950s", "1960s"] });
    expect(formatDecadeSpan(place)).toBe("1950s → 1960s");
  });

  it("ends in the last decade, not 'today', for a closed place, even in the latest decade", () => {
    const place = createTestPlace({ status: "closed", decades: ["1970s", "2020s"] });
    expect(formatDecadeSpan(place)).toBe("1970s → 2020s");
  });

  it("ends in the last decade for a demolished place", () => {
    const place = createTestPlace({ status: "demolished", decades: ["1960s", "1970s"] });
    expect(formatDecadeSpan(place)).toBe("1960s → 1970s");
  });

  it("returns just the decade when there is only one", () => {
    const place = createTestPlace({ status: "closed", decades: ["1950s"] });
    expect(formatDecadeSpan(place)).toBe("1950s");
  });

  // Boundary between two branches: "today" wins over "single decade".
  it("returns '<decade> → today' for an open place whose only decade is the latest one", () => {
    const place = createTestPlace({ status: "open", decades: ["2020s"] });
    expect(formatDecadeSpan(place)).toBe("2020s → today");
  });

  it("sorts decades chronologically, whatever order the data lists them in", () => {
    const place = createTestPlace({ status: "closed", decades: ["1990s", "1960s", "1980s"] });
    expect(formatDecadeSpan(place)).toBe("1960s → 1990s");
  });

  it("treats a repeated decade as a single decade", () => {
    const place = createTestPlace({ status: "closed", decades: ["1970s", "1970s"] });
    expect(formatDecadeSpan(place)).toBe("1970s");
  });

  it("does not reorder the place's own decades list", () => {
    // Arrange
    const place = createTestPlace({ status: "closed", decades: ["1990s", "1960s"] });

    // Act
    formatDecadeSpan(place);

    // Assert
    expect(place.decades).toEqual(["1990s", "1960s"]);
  });
});

describe("formatSourceName", () => {
  it("returns the website's domain without 'www.'", () => {
    const source = { label: "NPR article", url: "https://www.npr.org/2020/08/26/some-story" };
    expect(formatSourceName(source)).toBe("npr.org");
  });

  it("keeps subdomains other than 'www'", () => {
    const source = { label: "MCNY blog", url: "https://blog.mcny.org/2015/05/19/post/" };
    expect(formatSourceName(source)).toBe("blog.mcny.org");
  });

  it("returns the domain in lowercase", () => {
    const source = { label: "NPR article", url: "https://WWW.NPR.org/story" };
    expect(formatSourceName(source)).toBe("npr.org");
  });

  it("falls back to the label when the URL is broken", () => {
    const source = { label: "Some book, page 12", url: "not a url" };
    expect(formatSourceName(source)).toBe("Some book, page 12");
  });

  it("falls back to the label when the URL is empty", () => {
    const source = { label: "Interview notes", url: "" };
    expect(formatSourceName(source)).toBe("Interview notes");
  });

  // Weird input: a valid URL with no domain (e.g. mailto:) must not give empty link text.
  it("falls back to the label when the URL has no domain", () => {
    const source = { label: "Email the archive", url: "mailto:archive@example.com" };
    expect(formatSourceName(source)).toBe("Email the archive");
  });
});

describe("splitStoryIntoParagraphs", () => {
  it("splits paragraphs joined by blank lines", () => {
    expect(splitStoryIntoParagraphs("First.\n\nSecond.\n\nThird.")).toEqual([
      "First.",
      "Second.",
      "Third.",
    ]);
  });

  it("treats a single line break as a new paragraph too", () => {
    expect(splitStoryIntoParagraphs("First.\nSecond.")).toEqual(["First.", "Second."]);
  });

  it("keeps a story with no line breaks as one paragraph", () => {
    expect(splitStoryIntoParagraphs("Just one paragraph.")).toEqual(["Just one paragraph."]);
  });

  it("drops blank lines and stray spaces", () => {
    expect(splitStoryIntoParagraphs("  First.  \n \n\n  Second.\n")).toEqual(["First.", "Second."]);
  });

  it("gives no paragraphs for an empty or blank story", () => {
    expect(splitStoryIntoParagraphs("")).toEqual([]);
    expect(splitStoryIntoParagraphs("  \n\n  ")).toEqual([]);
  });
});
