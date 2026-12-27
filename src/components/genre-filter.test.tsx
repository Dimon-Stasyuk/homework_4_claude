import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { startTransition, Suspense } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import type { GenresResult } from "@/lib/rawg";
import { GenreFilter, GenreFilterLoader } from "./genre-filter";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeEach(() => push.mockClear());

const GENRES = [
  { slug: "action", name: "Action" },
  { slug: "role-playing-games-rpg", name: "RPG" },
];

const renderFilter = (query: { search?: string; genre?: string }) =>
  render(
    <GenreFilter
      genres={GENRES}
      query={{ search: "", genre: "", page: 3, ...query }}
    />,
  );

const group = () => screen.getByRole("group", { name: "Filter by genre" });
const choose = (name: string) =>
  fireEvent.click(within(group()).getByRole("button", { name }));
const selected = () =>
  within(group())
    .queryAllByRole("button", { pressed: true })
    .map((button) => button.textContent);

test("applies a genre on click, keeps the search and starts from page 1", () => {
  renderFilter({ search: "portal" });
  expect(selected()).toEqual(["All genres"]);

  choose("RPG");

  expect(push.mock.calls).toEqual([
    ["/games?search=portal&genre=role-playing-games-rpg"],
  ]);
});

test("replaces the selected genre with another one", () => {
  renderFilter({ genre: "action" });
  expect(selected()).toEqual(["Action"]);

  choose("RPG");

  expect(push.mock.calls).toEqual([["/games?genre=role-playing-games-rpg"]]);
});

test.each(["All genres", "Action"])(
  "clears the selected genre with a click on %s",
  (name) => {
    renderFilter({ search: "portal", genre: "action" });

    choose(name);

    expect(push.mock.calls).toEqual([["/games?search=portal"]]);
  },
);

test("does nothing when there is no genre to clear", () => {
  renderFilter({});

  choose("All genres");

  expect(push).not.toHaveBeenCalled();
});

test("selects nothing for an unknown genre, which can still be cleared", () => {
  renderFilter({ genre: "no-such-genre" });
  expect(selected()).toEqual([]);

  choose("All genres");

  expect(push.mock.calls).toEqual([["/games"]]);
});

test("moves between the genres with the arrow keys", async () => {
  renderFilter({});
  const [all, action] = within(group()).getAllByRole("button");

  all.focus();
  fireEvent.keyDown(all, { key: "ArrowRight" });

  await vi.waitFor(() => expect(action).toHaveFocus());
});

/** Renders the loader like a navigation does: in a transition. */
async function navigate(
  rerender: (ui: React.ReactNode) => void,
  genres: Promise<GenresResult>,
  genre: string,
) {
  await act(async () =>
    startTransition(() =>
      rerender(
        <Suspense fallback="Loading">
          <GenreFilterLoader
            genres={genres}
            query={{ search: "", genre, page: 1 }}
          />
        </Suspense>,
      ),
    ),
  );
}

const LOADED = Promise.resolve<GenresResult>({ ok: true, genres: GENRES });
const FAILED = Promise.resolve<GenresResult>({ ok: false });
const NEVER = new Promise<GenresResult>(() => {});

test("follows the address without waiting for the genres to load again", async () => {
  const { rerender } = render(null);
  await navigate(rerender, LOADED, "");

  await navigate(rerender, NEVER, "action");

  expect(selected()).toEqual(["Action"]);
});

test("keeps the genres when they fail to load again", async () => {
  const { rerender } = render(null);
  await navigate(rerender, LOADED, "");

  await navigate(rerender, FAILED, "action");

  expect(selected()).toEqual(["Action"]);
});

test("shows the filter when the genres load after a failure", async () => {
  const { rerender } = render(null);
  await navigate(rerender, FAILED, "");
  expect(screen.getByText(/We couldn't load the genres/)).toBeInTheDocument();

  await navigate(rerender, LOADED, "action");

  expect(selected()).toEqual(["Action"]);
});
