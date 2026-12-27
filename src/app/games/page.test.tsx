import { render, screen, within } from "@testing-library/react";
import { renderToReadableStream } from "react-dom/server.edge";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  FAKE_KEY,
  fakeRawg,
  rawgGame,
  rawgList,
  resetRawg,
} from "@/test/fake-rawg";
import CatalogPage from "./page";

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }));

let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  log = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(resetRawg);

/** Renders the page on the server, waits for the data and returns the HTML. */
async function loadCatalog() {
  // The size limit keeps React from moving a long list into a hidden element.
  const stream = await renderToReadableStream(<CatalogPage />, {
    progressiveChunkSize: Infinity,
  });
  await stream.allReady;
  const html = await new Response(stream).text();
  render(<div dangerouslySetInnerHTML={{ __html: html }} />);
  return html;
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

  const stream = await renderToReadableStream(<CatalogPage />);
  const reader = stream.getReader();
  const shell = new TextDecoder().decode((await reader.read()).value);
  render(<div dangerouslySetInnerHTML={{ __html: shell }} />);

  expect(screen.getByRole("status")).toHaveTextContent("Loading games");
  expect(screen.queryByRole("listitem")).toBeNull();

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
