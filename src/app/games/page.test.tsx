import { screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  FAKE_KEY,
  fakeRawg,
  rawgGame,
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
function requestedParams(fetchMock: ReturnType<typeof fakeRawg>) {
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const { searchParams } = new URL(String(fetchMock.mock.calls[0][0]));
  searchParams.delete("key");
  searchParams.delete("page_size");
  return Object.fromEntries(searchParams);
}

test("shows the games in the order of RAWG, each with its facts and link", async () => {
  fakeRawg(async () =>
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
  expect(within(games[0]).getByRole("link")).toHaveAttribute(
    "href",
    "/games/portal-2",
  );
  expect(games[0]).toHaveTextContent("Shooter, 2011");
  expect(games[0]).toHaveTextContent("Rated 4.6");
});

test("sends covers through the image optimizer", async () => {
  fakeRawg(async () => rawgList([rawgGame()]));
  await loadCatalog();

  const cover = document.querySelector("li img");
  expect(cover?.getAttribute("src")).toMatch(/^\/_next\/image\?/);
  expect(cover?.getAttribute("srcset")).not.toMatch(/(^|, )https:/);
});

test("leaves out the facts that RAWG does not have", async () => {
  fakeRawg(async () =>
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
  fakeRawg(() => new Promise((resolve) => (answer = resolve)));

  const stream = await renderPageShell(catalogPage({ search: "limbo" }));

  expect(screen.getByRole("status")).toHaveTextContent("Loading games");
  expect(screen.queryByRole("listitem")).toBeNull();
  expect(screen.getByRole("searchbox")).toBeVisible();

  answer(rawgList([]));
  await stream.allReady;
});

test("shows the error message when RAWG fails", async () => {
  fakeRawg(async () => new Response(null, { status: 502 }));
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
  fakeRawg(respond);

  expect(await loadCatalog()).not.toContain(FAKE_KEY);
  expect(JSON.stringify(log.mock.calls)).not.toContain(FAKE_KEY);
});

test("shows the results of the address and fills in the search field", async () => {
  const fetchMock = fakeRawg(async () => rawgList([rawgGame()]));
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
  ["page 0", { search: "portal", page: "0" }, { search: "portal" }],
  ["a negative page", { search: "portal", page: "-2" }, { search: "portal" }],
  ["a page with a fraction", { page: "1.5" }, { ordering: "-added" }],
  ["a page that is not a number", { page: "two" }, { ordering: "-added" }],
  ["an empty page", { page: "" }, { ordering: "-added" }],
])("asks RAWG for the right games with %s", async (_, address, params) => {
  const fetchMock = fakeRawg(async () => rawgList([rawgGame()]));
  await loadCatalog(address);

  expect(requestedParams(fetchMock)).toEqual(params);
});

test.each([
  ["the first page", {}, true, { Next: "/games?page=2" }],
  [
    "a page in the middle",
    { search: "portal & co", page: "2" },
    true,
    {
      Previous: "/games?search=portal+%26+co",
      Next: "/games?search=portal+%26+co&page=3",
    },
  ],
  ["the last page", { page: "3" }, false, { Previous: "/games?page=2" }],
  ["the only page", { search: "portal" }, false, {}],
])(
  "links only to the pages that exist from %s",
  async (_, address, hasNext, links) => {
    fakeRawg(async () => rawgList([rawgGame()], hasNext ? {} : { next: null }));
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
  ["a page past the end", { search: "portal", page: "999" }, rawgInvalidPage],
  ["a huge page number", { page: "9".repeat(400) }, rawgInvalidPage],
])("shows that nothing is found for %s", async (_, address, answer) => {
  fakeRawg(async () => answer());
  await loadCatalog(address);

  expect(
    screen.getByRole("heading", { name: "No games found" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Clear search" })).toHaveAttribute(
    "href",
    "/games",
  );
  expect(screen.queryByRole("navigation", { name: "Pages" })).toBeNull();
  expect(screen.queryByRole("alert")).toBeNull();
});
