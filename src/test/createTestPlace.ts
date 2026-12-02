import type { Place } from "../types/place";

// Builds a small, valid, made-up place for tests. Pass only the fields a test cares
// about; everything else gets a boring default. Tests use this instead of the real
// data in src/data/places.ts, so editing your places never breaks a function test.
export function createTestPlace(overrides: Partial<Place> = {}): Place {
  return {
    id: "test-place",
    name: "Test Place",
    address: "1 Test Street, New York, NY 10001",
    latitude: 40.73,
    longitude: -73.99,
    category: "venue",
    artists: ["Test Artist"],
    works: [],
    genres: ["rock"],
    decades: ["1970s"],
    neighborhoods: ["Greenwich Village"],
    borough: "Manhattan",
    shortDescription: "A short test description.",
    story: "A longer test story.",
    sources: [{ label: "Test Source", url: "https://example.com/source" }],
    status: "open",
    verified: false,
    ...overrides,
  };
}
