import { screen, within } from "@testing-library/react";
import { permanentRedirect } from "next/navigation";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  FAKE_KEY,
  fakeRawg,
  rawgGameDetails,
  resetRawg,
} from "@/test/fake-rawg";
import { renderPage, renderPageShell } from "@/test/render-page";
import GamePage, { generateMetadata } from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  // Like the real one, it stops the render.
  permanentRedirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  log = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(resetRawg);

const props = (slug = "portal-2") => ({
  params: Promise.resolve({ slug }),
  searchParams: Promise.resolve({}),
});

const loadGame = (slug?: string) => renderPage(<GamePage {...props(slug)} />);

const notFound = async () =>
  Response.json({ detail: "Not found." }, { status: 404 });

/** The facts as [name, value], in the order of the page. */
function facts() {
  return screen
    .queryAllByRole("term")
    .map((term) => [
      term.textContent,
      [...term.parentElement!.querySelectorAll("dd")].map(
        (value) => value.textContent,
      ),
    ]);
}

test("shows the name, cover, description and facts of a game", async () => {
  fakeRawg(async () => Response.json(rawgGameDetails()));
  await loadGame();

  expect(
    screen.getByRole("heading", { level: 1, name: "Portal 2" }),
  ).toBeInTheDocument();
  expect(screen.getByText("You play as Chell, a test subject.").tagName).toBe(
    "P",
  );
  expect(screen.getByText("The game is often praised.").tagName).toBe("P");
  expect(facts()).toEqual([
    ["Rating", ["4.6"]],
    ["Metacritic score", ["95"]],
    ["Release date", ["April 18, 2011"]],
    ["Genres", ["Shooter", "Puzzle"]],
    ["Platforms", ["PC", "Xbox 360"]],
    ["Developers", ["Valve Software"]],
    ["Publishers", ["Electronic Arts, Valve"]],
    ["Age rating", ["Everyone 10+"]],
    ["Official website", ["thinkwithportals.com"]],
  ]);
  expect(
    screen.getByRole("link", { name: "thinkwithportals.com" }),
  ).toHaveAttribute("href", "http://www.thinkwithportals.com/");
});

// jsdom has no layout, so this checks only the class that limits the column.
test("keeps a very long word from widening the page on a phone", async () => {
  const name = "a".repeat(80);
  fakeRawg(async () => Response.json(rawgGameDetails({ name })));
  await loadGame();

  expect(
    screen.getByRole("heading", { level: 1, name }).closest(".grid"),
  ).toHaveClass("grid-cols-1");
});

test("hides the facts that RAWG does not have", async () => {
  fakeRawg(async () =>
    Response.json(
      rawgGameDetails({
        background_image: null,
        description: "",
        genres: [],
        platforms: null,
        released: null,
        rating: 0,
        ratings_count: 0,
        metacritic: null,
        developers: [],
        publishers: [],
        esrb_rating: null,
        website: "",
      }),
    ),
  );
  await loadGame();

  expect(screen.getByRole("main")).toHaveTextContent(/^Portal 2$/);
  expect(facts()).toEqual([]);
  expect(document.querySelector("img")).toBeNull();
});

test("shows HTML in the description as text", async () => {
  fakeRawg(async () =>
    Response.json(
      rawgGameDetails({
        description:
          '<p onclick="a()">Safe <b>text</b></p><img src=x onerror=alert(1)><p>&lt;script&gt;alert(2)&lt;/script&gt;</p>',
      }),
    ),
  );
  const html = await loadGame();

  expect(screen.getByText("Safe text")).toBeInTheDocument();
  expect(screen.getByText("<script>alert(2)</script>").tagName).toBe("P");
  expect(html).not.toMatch(/<script>alert|onclick|onerror/);
});

test("sends the cover and its blurred copy through the image optimizer", async () => {
  fakeRawg(async () => Response.json(rawgGameDetails()));
  await loadGame();

  const images = [...document.querySelectorAll("img")];
  expect(images).toHaveLength(2);
  for (const image of images) {
    expect(image.getAttribute("src")).toMatch(/^\/_next\/image\?/);
    expect(image.getAttribute("srcset")).not.toMatch(/(^|, )https:/);
  }
});

test("shows a message and a way to the Catalog for an unknown game", async () => {
  fakeRawg(notFound);
  await loadGame("no-such-game");

  expect(
    screen.getByRole("heading", { level: 1, name: "Game not found" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("main")).toHaveTextContent(
    "This game isn't in the catalog.",
  );
  expect(
    screen.getByRole("link", { name: "Browse the catalog" }),
  ).toHaveAttribute("href", "/games");
});

test("sends the visitor to the new address of a game", async () => {
  fakeRawg(async () =>
    Response.json({ redirect: true, slug: "grand-theft-auto-v" }),
  );
  await loadGame("gta-v");

  expect(permanentRedirect).toHaveBeenCalledWith("/games/grand-theft-auto-v");
});

test("shows a skeleton while the game loads", async () => {
  let answer: (response: Response) => void = () => {};
  fakeRawg(() => new Promise((resolve) => (answer = resolve)));

  const stream = await renderPageShell(<GamePage {...props()} />);

  expect(screen.getByRole("status")).toHaveTextContent("Loading the game");
  expect(screen.queryByRole("heading")).toBeNull();

  answer(Response.json(rawgGameDetails()));
  await stream.allReady;
});

test("shows the error message when RAWG fails", async () => {
  fakeRawg(async () => new Response(null, { status: 502 }));
  await loadGame();

  const alert = screen.getByRole("alert");
  expect(
    within(alert).getByRole("heading", {
      level: 1,
      name: "We couldn't load this game",
    }),
  ).toBeInTheDocument();
  expect(alert).not.toHaveTextContent("the games");
  expect(within(alert).getByRole("button")).toHaveTextContent("Try again");
});

test.each([
  ["a game", async () => Response.json(rawgGameDetails())],
  [
    "a failure",
    async (input: unknown) => {
      throw new Error(`Cannot fetch ${input}`);
    },
  ],
])("keeps the key out of the HTML and the logs with %s", async (_, respond) => {
  fakeRawg(respond);

  expect(await loadGame()).not.toContain(FAKE_KEY);
  expect(JSON.stringify(log.mock.calls)).not.toContain(FAKE_KEY);
});

test("gives a game its own title and description", async () => {
  fakeRawg(async () => Response.json(rawgGameDetails()));

  expect(await generateMetadata(props())).toEqual({
    title: "Portal 2",
    description: "You play as Chell, a test subject.",
  });
});

test("describes a game that has no description, and shortens a long one", async () => {
  fakeRawg(async () => Response.json(rawgGameDetails({ description: "" })));
  expect(await generateMetadata(props())).toMatchObject({
    description: "See the release date, platforms and ratings of Portal 2.",
  });

  fakeRawg(async () =>
    Response.json(rawgGameDetails({ description: "word ".repeat(100) })),
  );
  const { description } = await generateMetadata(props());
  expect(description).toMatch(/^word( word)+…$/);
  expect(description!.length).toBeLessThanOrEqual(160);
});

test("keeps an unknown game out of search engines", async () => {
  fakeRawg(notFound);

  expect(await generateMetadata(props("no-such-game"))).toEqual({
    title: "Game not found",
    robots: { index: false },
  });
});

test("gives a page that failed to load a general title", async () => {
  fakeRawg(async () => new Response(null, { status: 502 }));

  expect(await generateMetadata(props())).toEqual({ title: "Game details" });
});
