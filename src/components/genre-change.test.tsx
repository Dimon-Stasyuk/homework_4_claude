import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import type { CatalogQuery } from "@/lib/catalog-query";
import { GenreChangeProvider } from "./genre-change";
import { CatalogSearch } from "./catalog-search";
import { GenreFilter } from "./genre-filter";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeEach(() => push.mockClear());

const GENRES = [
  { slug: "action", name: "Action" },
  { slug: "puzzle", name: "Puzzle" },
];

/** Shows the controls of the Catalog. The result moves them to an address. */
function openCatalog(start: Partial<CatalogQuery> = {}) {
  const controls = (query: Partial<CatalogQuery>) => {
    const full = { search: "", genre: "", page: 1, ...query };
    return (
      <GenreChangeProvider>
        <CatalogSearch query={full} />
        <GenreFilter genres={GENRES} query={full} />
      </GenreChangeProvider>
    );
  };
  const { rerender } = render(controls(start));
  return (query: Partial<CatalogQuery>) => rerender(controls(query));
}

const field = () => screen.getByRole("searchbox");
const type = (value: string) =>
  fireEvent.change(field(), { target: { value } });
const choose = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

test("keeps the text that is not submitted when the genre changes", () => {
  const goTo = openCatalog({ search: "limbo", page: 3 });

  type("portal");
  choose("Puzzle");
  // The text is not submitted, so it stays out of the address.
  expect(push.mock.calls).toEqual([["/games?search=limbo&genre=puzzle"]]);
  goTo({ search: "limbo", genre: "puzzle" });
  expect(field()).toHaveValue("portal");

  choose("Action");
  goTo({ search: "limbo", genre: "action" });
  expect(field()).toHaveValue("portal");
});

test("follows the address after Back and Forward, also with the same search", () => {
  const goTo = openCatalog();
  type("portal");
  choose("Puzzle");
  goTo({ genre: "puzzle" });

  goTo({});
  expect(field()).toHaveValue("");

  // Forward repeats the change of address that the filter made before.
  type("portal");
  goTo({ genre: "puzzle" });
  expect(field()).toHaveValue("");
});

test("empties the field after Clear search and filter", () => {
  const goTo = openCatalog();
  choose("Puzzle");
  goTo({ genre: "puzzle" });
  type("portal");

  goTo({});

  expect(field()).toHaveValue("");
});
