import { screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  FAKE_KEY,
  fakeRawg,
  rawgGame,
  rawgList,
  resetRawg,
} from "@/test/fake-rawg";
import { renderPage, renderPageShell } from "@/test/render-page";
import HomePage, { metadata } from "./page";

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }));

let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  log = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(resetRawg);

const EIGHT_GAMES = Array.from({ length: 8 }, (_, index) =>
  rawgGame({
    slug: `game-${index + 1}`,
    name: `Game ${index + 1}`,
    background_image: `https://media.rawg.io/media/games/cover-${index + 1}.jpg`,
  }),
);

function expectWelcome() {
  expect(
    screen.getByRole("heading", { level: 1, name: "Find your next game" }),
  ).toBeInTheDocument();
  expect(
    screen.getByText("Search the catalog by name or browse it by genre."),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "Browse the catalog" }),
  ).toHaveAttribute("href", "/games");
}

/** The images outside the strip. */
const welcomeCovers = () =>
  [...document.querySelectorAll("img")].filter((image) => !image.closest("li"));

test("welcomes the visitor and shows the 8 Picks, each with its link", async () => {
  const fetchMock = fakeRawg(async () => rawgList(EIGHT_GAMES));
  await renderPage(<HomePage />);

  expectWelcome();
  const picks = screen.getAllByRole("listitem");
  expect(
    picks.map((pick) => [
      within(pick).getByRole("heading").textContent,
      within(pick).getByRole("link").getAttribute("href"),
    ]),
  ).toEqual([
    ["Game 1", "/games/game-1"],
    ["Game 2", "/games/game-2"],
    ["Game 3", "/games/game-3"],
    ["Game 4", "/games/game-4"],
    ["Game 5", "/games/game-5"],
    ["Game 6", "/games/game-6"],
    ["Game 7", "/games/game-7"],
    ["Game 8", "/games/game-8"],
  ]);
  // The cards stand under the heading of the section.
  expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(8);
  // The cover and the strip share one request.
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("puts the cover of the first pick behind the welcome text", async () => {
  fakeRawg(async () => rawgList(EIGHT_GAMES));
  await renderPage(<HomePage />);

  expect(welcomeCovers()).toHaveLength(1);
  const [cover] = welcomeCovers();
  expect(cover).toHaveAttribute("alt", "");
  expect(cover.getAttribute("src")).toMatch(/^\/_next\/image\?/);
  expect(cover.getAttribute("src")).toContain("cover-1.jpg");
});

test("welcomes the visitor without a cover", async () => {
  fakeRawg(async () => rawgList([rawgGame({ background_image: null })]));
  await renderPage(<HomePage />);

  expectWelcome();
  expect(welcomeCovers()).toEqual([]);
  expect(screen.getByRole("listitem")).toHaveTextContent("Portal 2");
});

test("shows the welcome text and a skeleton while the Picks load", async () => {
  let answer: (response: Response) => void = () => {};
  fakeRawg(() => new Promise((resolve) => (answer = resolve)));

  const stream = await renderPageShell(<HomePage />);

  expectWelcome();
  expect(screen.getByRole("status")).toHaveTextContent("Loading games");
  expect(screen.queryByRole("listitem")).toBeNull();

  answer(rawgList(EIGHT_GAMES));
  await stream.allReady;
});

test("keeps the welcome text and shows the error message when the Picks fail", async () => {
  fakeRawg(async () => new Response(null, { status: 502 }));
  await renderPage(<HomePage />);

  expectWelcome();
  const alert = screen.getByRole("alert");
  expect(alert).toHaveTextContent("We couldn't load the games");
  expect(within(alert).getByRole("button")).toHaveTextContent("Try again");
  expect(screen.queryByRole("listitem")).toBeNull();
  expect(welcomeCovers()).toEqual([]);
});

test.each([
  ["games", async () => rawgList(EIGHT_GAMES)],
  [
    "a failure",
    async (input: unknown) => {
      throw new Error(`Cannot fetch ${input}`);
    },
  ],
])("keeps the key out of the HTML and the logs with %s", async (_, respond) => {
  fakeRawg(respond);

  expect(await renderPage(<HomePage />)).not.toContain(FAKE_KEY);
  expect(JSON.stringify(log.mock.calls)).not.toContain(FAKE_KEY);
});

test("has its own description and keeps the default title", () => {
  expect(metadata.title).toBeUndefined();
  expect(metadata.description).toBeTruthy();
});
