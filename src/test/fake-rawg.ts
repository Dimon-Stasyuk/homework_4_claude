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
export function rawgList(
  games: unknown[],
  overrides: Record<string, unknown> = {},
) {
  return Response.json({
    count: 1000,
    next: `https://api.rawg.io/api/games?key=${FAKE_KEY}&page=2`,
    previous: null,
    results: games,
    ...overrides,
  });
}

/** The list of genres, cut down to three. */
export function rawgGenres() {
  return Response.json({
    count: 3,
    next: null,
    previous: null,
    results: [
      { id: 4, name: "Action", slug: "action", games_count: 190000 },
      { id: 7, name: "Puzzle", slug: "puzzle", games_count: 97000 },
      {
        id: 5,
        name: "RPG",
        slug: "role-playing-games-rpg",
        games_count: 60000,
      },
    ],
  });
}

/** The answer of RAWG to a page past the end. */
export function rawgInvalidPage() {
  return Response.json({ detail: "Invalid page." }, { status: 404 });
}

/** One game as RAWG returns it by slug, cut down to a few fields. */
export function rawgGameDetails(overrides: Record<string, unknown> = {}) {
  return {
    ...rawgGame(),
    description:
      "<p>You play as Chell, a test subject.</p>\n<p>The game is often praised.</p>",
    metacritic: 95,
    website: "http://www.thinkwithportals.com/",
    platforms: [
      { platform: { name: "PC", slug: "pc" } },
      { platform: { name: "Xbox 360", slug: "xbox360" } },
    ],
    developers: [{ name: "Valve Software", slug: "valve-software" }],
    publishers: [
      { name: "Electronic Arts", slug: "electronic-arts" },
      { name: "Valve", slug: "valve" },
    ],
    esrb_rating: { name: "Everyone 10+", slug: "everyone-10-plus" },
    ...overrides,
  };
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
