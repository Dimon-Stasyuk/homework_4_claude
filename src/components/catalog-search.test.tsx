import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { CatalogSearch } from "./catalog-search";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeEach(() => push.mockClear());

const field = () => screen.getByRole("searchbox", { name: "Search games" });
const type = (value: string) =>
  fireEvent.change(field(), { target: { value } });
const submit = () =>
  fireEvent.click(screen.getByRole("button", { name: "Search" }));

test("searches on submit, not while typing, and starts from page 1", () => {
  render(<CatalogSearch query={{ search: "limbo", genre: "", page: 4 }} />);

  type("  portal & co ");
  expect(push).not.toHaveBeenCalled();

  submit();
  expect(push.mock.calls).toEqual([["/games?search=portal+%26+co"]]);
  expect(field()).toHaveValue("portal & co");
});

test("keeps the genre in a new search, also before the JavaScript loads", () => {
  const { container } = render(
    <CatalogSearch query={{ search: "limbo", genre: "puzzle", page: 4 }} />,
  );

  expect(
    Object.fromEntries(new FormData(container.querySelector("form")!)),
  ).toEqual({ search: "limbo", genre: "puzzle" });

  type("portal");
  submit();
  expect(push.mock.calls).toEqual([["/games?search=portal&genre=puzzle"]]);
});

test("shows the whole catalog after a blank search", () => {
  render(<CatalogSearch query={{ search: "limbo", genre: "", page: 1 }} />);

  type("   ");
  submit();

  expect(push.mock.calls).toEqual([["/games"]]);
});

test("limits the search text to 100 characters", () => {
  render(<CatalogSearch query={{ search: "", genre: "", page: 1 }} />);

  expect(field()).toHaveAttribute("maxlength", "100");
});

test("follows the address, for example after Back", () => {
  const { rerender } = render(
    <CatalogSearch query={{ search: "portal", genre: "", page: 1 }} />,
  );
  type("unfinished");

  rerender(<CatalogSearch query={{ search: "limbo", genre: "", page: 1 }} />);

  expect(field()).toHaveValue("limbo");
});
