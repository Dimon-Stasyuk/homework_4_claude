import { vi } from "vitest";

export const FAKE_KEY = "fake-key-123";

/** One game as RAWG returns it in a list, cut down to a few fields. */
export function rawgGame(overrides: Record<string, unknown> = {}) {
  return {
    slug: "portal-2",
    name: "Portal 2",
    released: "2011-04-18",
    background_image: "https://media.rawg.io/media/games/328/portal-2.jpg",
    rating: 4.58,
    ratings_count: 5700,
    genres: [
      { name: "Shooter", slug: "shooter" },
      { name: "Puzzle", slug: "puzzle" },
    ],
    ...overrides,
  };
}

/** A list response. Like the real one, its `next` link contains the key. */
export function rawgList(games: unknown[]) {
  return Response.json({
    count: 1000,
    next: `https://api.rawg.io/api/games?key=${FAKE_KEY}&page=2`,
    previous: null,
    results: games,
  });
}

/** Sets the fake key and replaces `fetch`. Undo it with `resetRawg`. */
export function fakeRawg(respond: typeof fetch) {
  vi.stubEnv("RAWG_API_KEY", FAKE_KEY);
  const fetchMock = vi.fn(respond);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

export function resetRawg() {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.restoreAllMocks();
}
