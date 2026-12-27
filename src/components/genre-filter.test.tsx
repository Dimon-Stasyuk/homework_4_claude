import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { GenreFilter } from "./genre-filter";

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
