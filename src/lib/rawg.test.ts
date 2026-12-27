import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  FAKE_KEY,
  fakeRawg,
  rawgGame,
  rawgList,
  resetRawg,
} from "@/test/fake-rawg";
import { searchCatalog } from "./rawg";

let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  log = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(resetRawg);

test("asks RAWG for the 21 most popular games", async () => {
  const fetchMock = fakeRawg(async () => rawgList([rawgGame()]));

  await searchCatalog();

  expect(fetchMock).toHaveBeenCalledTimes(1);
  const url = new URL(String(fetchMock.mock.calls[0][0]));
  expect(url.origin + url.pathname).toBe("https://api.rawg.io/api/games");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    key: FAKE_KEY,
    ordering: "-added",
    page_size: "21",
  });
});

test("returns the facts for a card, and nothing with the key", async () => {
  fakeRawg(async () => rawgList([rawgGame()]));

  const result = await searchCatalog();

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
  ["cover", { background_image: null }],
  ["cover", { background_image: "https://example.com/portal-2.jpg" }],
  ["genre", { genres: [] }],
  ["genre", { genres: null }],
  ["year", { released: null }],
  ["rating", { rating: 0, ratings_count: 0 }],
])("returns no %s for %o", async (fact, fields) => {
  fakeRawg(async () => rawgList([rawgGame(fields)]));

  expect(await searchCatalog()).toMatchObject({ games: [{ [fact]: null }] });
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

  expect(await searchCatalog()).toEqual({ ok: false });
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
  const result = searchCatalog().finally(settled);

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

  expect(await searchCatalog()).toEqual({ ok: false });
  expect(fetchMock).not.toHaveBeenCalled();
  expect(log.mock.calls).toEqual([
    ["RAWG request failed: RAWG_API_KEY is not set"],
  ]);
});
