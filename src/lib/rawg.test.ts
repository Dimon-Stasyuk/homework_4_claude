import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  FAKE_KEY,
  fakeRawg,
  rawgGame,
  rawgGameDetails,
  rawgGenres,
  rawgInvalidPage,
  rawgList,
  resetRawg,
} from "@/test/fake-rawg";
import { getGame, getGenres, getPicks, searchCatalog } from "./rawg";

let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  log = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(resetRawg);

test("asks RAWG for the 21 most popular games", async () => {
  const fetchMock = fakeRawg(async () => rawgList([rawgGame()]));

  await searchCatalog({ search: "", genre: "", page: 1 });

  expect(fetchMock).toHaveBeenCalledTimes(1);
  const url = new URL(String(fetchMock.mock.calls[0][0]));
  expect(url.origin + url.pathname).toBe("https://api.rawg.io/api/games");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    key: FAKE_KEY,
    ordering: "-added",
    page_size: "21",
  });
});

test("searches by name in the order of RAWG", async () => {
  const fetchMock = fakeRawg(async () => rawgList([rawgGame()]));

  await searchCatalog({ search: "portal & co", genre: "", page: 3 });

  const url = new URL(String(fetchMock.mock.calls[0][0]));
  expect(Object.fromEntries(url.searchParams)).toEqual({
    key: FAKE_KEY,
    search: "portal & co",
    page: "3",
    page_size: "21",
  });
});

test.each([
  ["alone, the most popular first", "", { ordering: "-added" }],
  ["together with a search", "portal", { search: "portal" }],
])("filters by genre %s", async (_, search, params) => {
  const fetchMock = fakeRawg(async () => rawgList([rawgGame()]));

  await searchCatalog({ search, genre: "puzzle", page: 1 });

  const url = new URL(String(fetchMock.mock.calls[0][0]));
  expect(Object.fromEntries(url.searchParams)).toEqual({
    key: FAKE_KEY,
    genres: "puzzle",
    page_size: "21",
    ...params,
  });
});

// RAWG reads a number as the id of a genre, and a comma as a list of genres.
test.each(["4", "action,puzzle", "a b", "../games"])(
  "returns no games and sends nothing for %o, which cannot be a genre",
  async (genre) => {
    const fetchMock = fakeRawg(async () => rawgList([rawgGame()]));

    expect(await searchCatalog({ search: "", genre, page: 1 })).toEqual({
      ok: true,
      games: [],
      hasNextPage: false,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  },
);

test("reports that the last page has no next page", async () => {
  fakeRawg(async () => rawgList([rawgGame()], { next: null }));

  expect(
    await searchCatalog({ search: "portal", genre: "", page: 2 }),
  ).toMatchObject({
    ok: true,
    hasNextPage: false,
  });
});

test("returns no games for a page past the end, without a log entry", async () => {
  fakeRawg(async () => rawgInvalidPage());

  expect(
    await searchCatalog({ search: "portal", genre: "", page: 99 }),
  ).toEqual({
    ok: true,
    games: [],
    hasNextPage: false,
  });
  expect(log).not.toHaveBeenCalled();
});

test("reports a 404 for the first page as a failure", async () => {
  fakeRawg(async () => new Response(null, { status: 404 }));

  expect(await searchCatalog({ search: "", genre: "", page: 1 })).toEqual({
    ok: false,
  });
  expect(log.mock.calls).toEqual([
    ["RAWG request failed: invalid response, status 404, path /api/games"],
  ]);
});

test("returns the facts for a card, and nothing with the key", async () => {
  fakeRawg(async () => rawgList([rawgGame()]));

  const result = await searchCatalog({ search: "", genre: "", page: 1 });

  expect(result).toEqual({
    ok: true,
    hasNextPage: true,
    games: [
      {
        slug: "portal-2",
        name: "Portal 2",
        cover: "https://media.rawg.io/media/games/328/portal-2.jpg",
        genre: "Shooter",
        year: "2011",
        rating: 4.58,
      },
    ],
  });
  expect(JSON.stringify(result)).not.toContain(FAKE_KEY);
});

test.each([
  ["cover", { background_image: null }],
  ["cover", { background_image: "https://example.com/portal-2.jpg" }],
  ["genre", { genres: [] }],
  ["genre", { genres: null }],
  ["year", { released: null }],
  ["rating", { rating: 0, ratings_count: 0 }],
])("returns no %s for %o", async (fact, fields) => {
  fakeRawg(async () => rawgList([rawgGame(fields)]));

  expect(await searchCatalog({ search: "", genre: "", page: 1 })).toMatchObject(
    {
      games: [{ [fact]: null }],
    },
  );
});

test.each([
  [
    "a bad status",
    async () => new Response("Unauthorized", { status: 401 }),
    "RAWG request failed: bad status, status 401, path /api/games",
  ],
  [
    "a network failure",
    async (input: unknown) => {
      throw new TypeError(`fetch failed: ${input}`);
    },
    "RAWG request failed: network error, path /api/games",
  ],
  [
    "a body that is not JSON",
    async () => new Response("<html>"),
    "RAWG request failed: invalid response, status 200, path /api/games",
  ],
  [
    "a body without games",
    async () => Response.json({ detail: "Something else" }),
    "RAWG request failed: invalid response, status 200, path /api/games",
  ],
])("reports %s and logs only safe facts", async (_, respond, message) => {
  fakeRawg(respond);

  expect(await searchCatalog({ search: "", genre: "", page: 1 })).toEqual({
    ok: false,
  });
  expect(log.mock.calls).toEqual([[message]]);
});

test("gives up after 8 seconds", async () => {
  vi.useFakeTimers();
  fakeRawg(
    (_, init) =>
      new Promise((_, reject) => {
        const signal = init?.signal;
        signal?.addEventListener("abort", () => reject(signal.reason));
      }),
  );
  const settled = vi.fn();
  const result = searchCatalog({ search: "", genre: "", page: 1 }).finally(
    settled,
  );

  await vi.advanceTimersByTimeAsync(7_999);
  expect(settled).not.toHaveBeenCalled();

  await vi.advanceTimersByTimeAsync(1);
  expect(await result).toEqual({ ok: false });
  expect(log.mock.calls).toEqual([
    ["RAWG request failed: timeout, path /api/games"],
  ]);
});

test("names the variable when the key is missing, and sends nothing", async () => {
  const fetchMock = fakeRawg(async () => rawgList([]));
  vi.stubEnv("RAWG_API_KEY", "");

  expect(await searchCatalog({ search: "", genre: "", page: 1 })).toEqual({
    ok: false,
  });
  expect(fetchMock).not.toHaveBeenCalled();
  expect(log.mock.calls).toEqual([
    ["RAWG request failed: RAWG_API_KEY is not set"],
  ]);
});

test("asks RAWG for all genres and returns only their names and slugs", async () => {
  const fetchMock = fakeRawg(async () => rawgGenres());

  const result = await getGenres();

  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(String(fetchMock.mock.calls[0][0])).toBe(
    `https://api.rawg.io/api/genres?page_size=40&key=${FAKE_KEY}`,
  );
  expect(result).toEqual({
    ok: true,
    genres: [
      { slug: "action", name: "Action" },
      { slug: "puzzle", name: "Puzzle" },
      { slug: "role-playing-games-rpg", name: "RPG" },
    ],
  });
});

test.each([
  [
    "a bad status",
    async () => new Response(null, { status: 502 }),
    "RAWG request failed: bad status, status 502, path /api/genres",
  ],
  [
    "a 404",
    async () => new Response(null, { status: 404 }),
    "RAWG request failed: invalid response, status 404, path /api/genres",
  ],
  [
    "an empty list",
    async () => Response.json({ results: [] }),
    "RAWG request failed: invalid response, status 200, path /api/genres",
  ],
])("reports %s for the genres", async (_, respond, message) => {
  fakeRawg(respond);

  expect(await getGenres()).toEqual({ ok: false });
  expect(log.mock.calls).toEqual([[message]]);
});

test("asks RAWG for one game and returns its facts, and nothing with the key", async () => {
  const fetchMock = fakeRawg(async () => Response.json(rawgGameDetails()));

  const result = await getGame("portal-2");

  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(String(fetchMock.mock.calls[0][0])).toBe(
    `https://api.rawg.io/api/games/portal-2?key=${FAKE_KEY}`,
  );
  expect(result).toEqual({
    status: "found",
    game: {
      name: "Portal 2",
      cover: "https://media.rawg.io/media/games/328/portal-2.jpg",
      description: [
        "You play as Chell, a test subject.",
        "The game is often praised.",
      ],
      genres: ["Shooter", "Puzzle"],
      platforms: ["PC", "Xbox 360"],
      released: "2011-04-18",
      rating: 4.58,
      metacritic: 95,
      developers: ["Valve Software"],
      publishers: ["Electronic Arts", "Valve"],
      ageRating: "Everyone 10+",
      website: "http://www.thinkwithportals.com/",
    },
  });
  expect(JSON.stringify(result)).not.toContain(FAKE_KEY);
});

test.each([
  ["cover", { background_image: "https://example.com/portal-2.jpg" }, null],
  ["description", { description: null }, []],
  ["description", { description: "<p></p>" }, []],
  ["genres", { genres: null }, []],
  ["platforms", { platforms: null }, []],
  ["platforms", { platforms: [] }, []],
  ["released", { released: null }, null],
  ["rating", { rating: 0, ratings_count: 1 }, null],
  ["metacritic", { metacritic: null }, null],
  ["developers", { developers: [] }, []],
  ["publishers", { publishers: null }, []],
  ["ageRating", { esrb_rating: null }, null],
  ["website", { website: "" }, null],
  ["website", { website: "javascript:alert(1)" }, null],
  ["website", { website: "not a url" }, null],
])("returns a game without %s for %o", async (fact, fields, nothing) => {
  fakeRawg(async () => Response.json(rawgGameDetails(fields)));

  expect(await getGame("portal-2")).toMatchObject({
    status: "found",
    game: { name: "Portal 2", [fact]: nothing },
  });
});

test.each([
  ["line breaks", "<p>One.<br />\nTwo.<br/>Three.</p>", ["One.\nTwo.\nThree."]],
  [
    "headings and lists",
    '<h3 class="a">Setting</h3>\r\n<ul><li>First</li><li>Second</li></ul>',
    ["Setting", "First", "Second"],
  ],
  [
    "inline tags",
    'A <b>bold</b> <a href="https://a.example/?a=1">link</a>',
    ["A bold link"],
  ],
  [
    "scripts, styles and comments",
    "<p>Safe<script>alert(1)</script><style>p{}</style><!-- <p>x</p> --></p>",
    ["Safe"],
  ],
  [
    "entities",
    "<p>Chell&#39;s &quot;gun&quot; &amp; 5 &lt; 6&nbsp;&#x2014; &amp;lt; &nope; &#99999999;</p>",
    ['Chell\'s "gun" & 5 < 6 \u2014 &lt; &nope; &#99999999;'],
  ],
  ["text without tags", "One.\n\nTwo, 5 < 6.", ["One.", "Two, 5 < 6."]],
])("turns %s in the description into text", async (_, description, text) => {
  fakeRawg(async () => Response.json(rawgGameDetails({ description })));

  expect(await getGame("portal-2")).toMatchObject({
    game: { description: text },
  });
});

test("reports a game that RAWG does not know, without a log entry", async () => {
  fakeRawg(async () =>
    Response.json({ detail: "Not found." }, { status: 404 }),
  );

  expect(await getGame("no-such-game")).toEqual({ status: "not-found" });
  expect(log).not.toHaveBeenCalled();
});

test("reports the new slug when RAWG answers an old one", async () => {
  fakeRawg(async () =>
    Response.json({ redirect: true, slug: "grand-theft-auto-v" }),
  );

  expect(await getGame("gta-v")).toEqual({
    status: "moved",
    slug: "grand-theft-auto-v",
  });
});

test.each(["..", ".", "", "a/b", "a%2Fb", "portal-2?page=2", "портал"])(
  "sends nothing for %o, which cannot be a slug",
  async (slug) => {
    const fetchMock = fakeRawg(async () => Response.json(rawgGameDetails()));

    expect(await getGame(slug)).toEqual({ status: "not-found" });
    expect(fetchMock).not.toHaveBeenCalled();
  },
);

test.each([
  [
    "a bad status",
    async () => new Response("Bad gateway", { status: 502 }),
    "RAWG request failed: bad status, status 502, path /api/games/portal-2",
  ],
  [
    "a network failure",
    async (input: unknown) => {
      throw new TypeError(`fetch failed: ${input}`);
    },
    "RAWG request failed: network error, path /api/games/portal-2",
  ],
  [
    "a body without a game",
    async () => Response.json({ detail: "Something else" }),
    "RAWG request failed: invalid response, status 200, path /api/games/portal-2",
  ],
  [
    "a redirect to something that is not a slug",
    async () => Response.json({ redirect: true, slug: "//example.com" }),
    "RAWG request failed: invalid response, status 200, path /api/games/portal-2",
  ],
  [
    "a redirect to the same slug",
    async () => Response.json({ redirect: true, slug: "portal-2" }),
    "RAWG request failed: invalid response, status 200, path /api/games/portal-2",
  ],
])("reports %s for one game", async (_, respond, message) => {
  fakeRawg(respond);

  expect(await getGame("portal-2")).toEqual({ status: "failed" });
  expect(log.mock.calls).toEqual([[message]]);
});

test("asks RAWG for the 8 most popular games of the last 12 months", async () => {
  const fetchMock = fakeRawg(async () => rawgList([rawgGame()]));

  vi.setSystemTime("2026-12-27T10:00:00Z");
  await getPicks();
  // The range moves forward with the date.
  vi.setSystemTime("2027-01-05T10:00:00Z");
  await getPicks();

  const [first, second] = fetchMock.mock.calls.map(
    ([input]) => new URL(String(input)),
  );
  expect(first.origin + first.pathname).toBe("https://api.rawg.io/api/games");
  expect(Object.fromEntries(first.searchParams)).toEqual({
    key: FAKE_KEY,
    dates: "2025-12-27,2026-12-27",
    ordering: "-added",
    page_size: "8",
  });
  expect(second.searchParams.get("dates")).toBe("2026-01-05,2027-01-05");
});

test("returns the Picks with the facts for a card, and nothing with the key", async () => {
  fakeRawg(async () => rawgList([rawgGame()]));

  const result = await getPicks();

  expect(result).toEqual({
    ok: true,
    games: [
      {
        slug: "portal-2",
        name: "Portal 2",
        cover: "https://media.rawg.io/media/games/328/portal-2.jpg",
        genre: "Shooter",
        year: "2011",
        rating: 4.58,
      },
    ],
  });
  expect(JSON.stringify(result)).not.toContain(FAKE_KEY);
});

test.each([
  ["a bad status", async () => new Response(null, { status: 502 })],
  ["no games", async () => rawgList([])],
])("reports Picks with %s as a failure", async (_, respond) => {
  fakeRawg(respond);

  expect(await getPicks()).toEqual({ ok: false });
  expect(log).toHaveBeenCalledTimes(1);
  expect(log.mock.calls[0][0]).toContain("path /api/games");
});
