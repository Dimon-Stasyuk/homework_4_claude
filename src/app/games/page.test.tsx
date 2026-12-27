import { cleanup, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  FAKE_KEY,
  fakeRawg,
  rawgGame,
  rawgGenres,
  rawgInvalidPage,
  rawgList,
  resetRawg,
} from "@/test/fake-rawg";
import { renderPage, renderPageShell } from "@/test/render-page";
import CatalogPage from "./page";

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }));

let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  log = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(resetRawg);

/** Answers the requests for games and genres. Returns the mock for the games. */
function fakeCatalog(
  games: typeof fetch,
  genres: typeof fetch = async () => rawgGenres(),
) {
  const gamesMock = vi.fn(games);
  fakeRawg((input, init) =>
    new URL(String(input)).pathname === "/api/genres"
      ? genres(input, init)
      : gamesMock(input, init),
  );
  return gamesMock;
}

type SearchParams = Record<string, string | string[] | undefined>;

const catalogPage = (searchParams: SearchParams = {}) => (
  <CatalogPage
    params={Promise.resolve({})}
    searchParams={Promise.resolve(searchParams)}
  />
);

const loadCatalog = (searchParams?: SearchParams) =>
  renderPage(catalogPage(searchParams));

/** What the page asked RAWG for, without the key. */
function requestedParams(fetchMock: ReturnType<typeof fakeCatalog>) {
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const { searchParams } = new URL(String(fetchMock.mock.calls[0][0]));
  searchParams.delete("key");
  searchParams.delete("page_size");
  return Object.fromEntries(searchParams);
}

test("shows the games in the order of RAWG, each with its facts and link", async () => {
  fakeCatalog(async () =>
    rawgList([
      rawgGame(),
      rawgGame({ slug: "limbo", name: "Limbo", released: "2010-07-21" }),
    ]),
  );
  await loadCatalog();

  expect(
    screen.getByRole("heading", { level: 1, name: "Catalog" }),
  ).toBeInTheDocument();
  const games = screen.getAllByRole("listitem");
  expect(
    games.map((game) => within(game).getByRole("heading").textContent),
  ).toEqual(["Portal 2", "Limbo"]);
  // The cards stand right under the title of the page.
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
  expect(within(games[0]).getByRole("link")).toHaveAttribute(
    "href",
    "/games/portal-2",
  );
  expect(games[0]).toHaveTextContent("Shooter, 2011");
  expect(games[0]).toHaveTextContent("Rated 4.6");
});

const announcement = () => document.querySelector('[aria-live="polite"]');

test.each([
  ["21 games shown", 21],
  ["1 game shown", 1],
  ["No games found", 0],
])("announces the result once: %s", async (text, count) => {
  const fetchMock = fakeCatalog(async () =>
    rawgList(
      Array.from({ length: count }, (_, index) =>
        rawgGame({ slug: `game-${index}` }),
      ),
    ),
  );
  await loadCatalog({ search: "portal" });

  expect(announcement()).toHaveTextContent(new RegExp(`^${text}$`));
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("leaves the loading and a failure to their own announcements", async () => {
  let answer: (response: Response) => void = () => {};
  fakeCatalog(() => new Promise((resolve) => (answer = resolve)));
  const stream = await renderPageShell(catalogPage());

  // The region is in the page before the result.
  expect(announcement()).toHaveTextContent(/^$/);

  answer(rawgList([]));
  await stream.allReady;
  cleanup();

  const fetchMock = fakeCatalog(
    async () => new Response(null, { status: 502 }),
  );
  await loadCatalog();

  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(announcement()).toHaveTextContent(/^$/);
  // A failure is not cached, so a second request would really go out.
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("sends covers through the image optimizer", async () => {
  fakeCatalog(async () => rawgList([rawgGame()]));
  await loadCatalog();

  const cover = document.querySelector("li img");
  expect(cover?.getAttribute("src")).toMatch(/^\/_next\/image\?/);
  expect(cover?.getAttribute("srcset")).not.toMatch(/(^|, )https:/);
});

test("leaves out the facts that RAWG does not have", async () => {
  fakeCatalog(async () =>
    rawgList([
      rawgGame({
        background_image: null,
        genres: [],
        released: null,
        rating: 0,
        ratings_count: 0,
      }),
    ]),
  );
  await loadCatalog();

  const game = screen.getByRole("listitem");
  expect(game).toHaveTextContent(/^Portal 2$/);
  expect(game.querySelector("img")).toBeNull();
});

test("shows a skeleton while the games load", async () => {
  let answer: (response: Response) => void = () => {};
  fakeCatalog(() => new Promise((resolve) => (answer = resolve)));

  const stream = await renderPageShell(catalogPage({ search: "limbo" }));

  expect(screen.getByRole("status")).toHaveTextContent("Loading games");
  expect(screen.queryByRole("listitem")).toBeNull();
  expect(screen.getByRole("searchbox")).toBeVisible();

  answer(rawgList([]));
  await stream.allReady;
});

test("shows the games while the genres load", async () => {
  let answer: (response: Response) => void = () => {};
  fakeCatalog(
    async () => rawgList([rawgGame()]),
    () => new Promise((resolve) => (answer = resolve)),
  );

  const stream = await renderPageShell(catalogPage());

  expect(screen.queryByRole("group", { name: "Filter by genre" })).toBeNull();
  expect(screen.getByText("Portal 2")).toBeInTheDocument();

  answer(rawgGenres());
  await stream.allReady;
});

test("shows a message in place of the filter when the genres fail", async () => {
  fakeCatalog(
    async () => rawgList([rawgGame()]),
    async () => new Response(null, { status: 502 }),
  );
  await loadCatalog({ search: "portal" });

  expect(
    screen.getByText("We couldn't load the genres. The search still works."),
  ).toBeInTheDocument();
  expect(screen.queryByRole("group", { name: "Filter by genre" })).toBeNull();
  expect(screen.getByRole("searchbox")).toHaveValue("portal");
  expect(screen.getByRole("listitem")).toHaveTextContent("Portal 2");
  expect(screen.queryByRole("alert")).toBeNull();
});

test("combines the search and the genre of the address", async () => {
  const fetchMock = fakeCatalog(async () => rawgList([rawgGame()]));
  await loadCatalog({ search: "portal", genre: "puzzle" });

  expect(requestedParams(fetchMock)).toEqual({
    search: "portal",
    genres: "puzzle",
  });
  const filter = screen.getByRole("group", { name: "Filter by genre" });
  expect(
    within(filter)
      .getAllByRole("button", { pressed: true })
      .map((button) => button.textContent),
  ).toEqual(["Puzzle"]);
});

test("shows the error message when RAWG fails", async () => {
  fakeCatalog(async () => new Response(null, { status: 502 }));
  await loadCatalog();

  const alert = screen.getByRole("alert");
  expect(alert).toHaveTextContent("We couldn't load the games");
  expect(alert).toHaveTextContent(
    "The game database didn't respond. Try again in a moment.",
  );
  expect(within(alert).getByRole("button")).toHaveTextContent("Try again");
});

test.each([
  ["games", async () => rawgList([rawgGame()])],
  [
    "a failure",
    async (input: unknown) => {
      throw new Error(`Cannot fetch ${input}`);
    },
  ],
])("keeps the key out of the HTML and the logs with %s", async (_, respond) => {
  fakeCatalog(respond, respond);

  expect(await loadCatalog()).not.toContain(FAKE_KEY);
  expect(JSON.stringify(log.mock.calls)).not.toContain(FAKE_KEY);
});

test("shows the results of the address and fills in the search field", async () => {
  const fetchMock = fakeCatalog(async () => rawgList([rawgGame()]));
  await loadCatalog({ search: "portal", page: "2" });

  expect(requestedParams(fetchMock)).toEqual({ search: "portal", page: "2" });
  expect(screen.getByRole("searchbox", { name: "Search games" })).toHaveValue(
    "portal",
  );
  expect(screen.getByRole("listitem")).toHaveTextContent("Portal 2");
});

test.each([
  ["no parameters", {}, { ordering: "-added" }],
  ["a blank search", { search: "   " }, { ordering: "-added" }],
  ["spaces around the search", { search: "  portal " }, { search: "portal" }],
  ["a long search", { search: "a".repeat(150) }, { search: "a".repeat(100) }],
  [
    "an emoji at the limit",
    { search: `${"a".repeat(99)}\u{1F3AE}` },
    { search: "a".repeat(99) },
  ],
  [
    "a repeated parameter",
    { search: ["portal", "limbo"], page: ["3", "4"] },
    { search: "portal", page: "3" },
  ],
  ["a genre", { genre: "puzzle" }, { genres: "puzzle", ordering: "-added" }],
  [
    "spaces around the genre",
    { genre: " puzzle " },
    { genres: "puzzle", ordering: "-added" },
  ],
  [
    "a repeated genre",
    { genre: ["puzzle", "action"] },
    { genres: "puzzle", ordering: "-added" },
  ],
  ["a blank genre", { genre: " " }, { ordering: "-added" }],
  ["page 0", { search: "portal", page: "0" }, { search: "portal" }],
  ["a negative page", { search: "portal", page: "-2" }, { search: "portal" }],
  ["a page with a fraction", { page: "1.5" }, { ordering: "-added" }],
  ["a page that is not a number", { page: "two" }, { ordering: "-added" }],
  ["an empty page", { page: "" }, { ordering: "-added" }],
])("asks RAWG for the right games with %s", async (_, address, params) => {
  const fetchMock = fakeCatalog(async () => rawgList([rawgGame()]));
  await loadCatalog(address);

  expect(requestedParams(fetchMock)).toEqual(params);
});

test.each([
  ["the first page", {}, true, { Next: "/games?page=2" }],
  [
    "a page in the middle",
    { search: "portal & co", genre: "puzzle", page: "2" },
    true,
    {
      Previous: "/games?search=portal+%26+co&genre=puzzle",
      Next: "/games?search=portal+%26+co&genre=puzzle&page=3",
    },
  ],
  ["the last page", { page: "3" }, false, { Previous: "/games?page=2" }],
  ["the only page", { search: "portal" }, false, {}],
])(
  "links only to the pages that exist from %s",
  async (_, address, hasNext, links) => {
    fakeCatalog(async () =>
      rawgList([rawgGame()], hasNext ? {} : { next: null }),
    );
    await loadCatalog(address);

    const nav = screen.queryByRole("navigation", { name: "Pages" });
    const found = nav ? within(nav).getAllByRole("link") : [];
    expect(
      Object.fromEntries(
        found.map((link) => [link.textContent, link.getAttribute("href")]),
      ),
    ).toEqual(links);
  },
);

test.each([
  [
    "a search without results",
    { search: "zzz" },
    () => rawgList([], { next: null }),
  ],
  [
    "an unknown genre",
    { genre: "no-such-genre" },
    () => rawgList([], { next: null }),
  ],
  ["a page past the end", { search: "portal", page: "999" }, rawgInvalidPage],
  ["a huge page number", { page: "9".repeat(400) }, rawgInvalidPage],
])("shows that nothing is found for %s", async (_, address, answer) => {
  fakeCatalog(async () => answer());
  await loadCatalog(address);

  expect(
    screen.getByRole("heading", { name: "No games found" }),
  ).toBeInTheDocument();
  expect(
    screen.getByText("Try another name or clear the filter."),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "Clear search and filter" }),
  ).toHaveAttribute("href", "/games");
  expect(screen.queryByRole("navigation", { name: "Pages" })).toBeNull();
  expect(screen.queryByRole("alert")).toBeNull();
});
