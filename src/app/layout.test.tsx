import { renderToStaticMarkup } from "react-dom/server";
import { render, screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import RootLayout, { metadata } from "./layout";
import { metadata as catalogMetadata } from "./games/page";

vi.mock("next/font/google", () => ({
  Figtree: () => ({ variable: "figtree" }),
  Tenor_Sans: () => ({ variable: "tenor-sans" }),
}));

test("puts the header links, the theme toggle and the RAWG link on every page", () => {
  const html = renderToStaticMarkup(
    <RootLayout params={Promise.resolve({})}>
      <main />
    </RootLayout>,
  );
  render(<div dangerouslySetInnerHTML={{ __html: html }} />);

  const header = within(screen.getByRole("banner"));
  expect(header.getByRole("link", { name: "Vesper" })).toHaveAttribute(
    "href",
    "/",
  );
  expect(header.getByRole("link", { name: "Catalog" })).toHaveAttribute(
    "href",
    "/games",
  );
  expect(header.getByRole("button")).toHaveTextContent(/theme/);

  // `NavigationFocus` finds the page content by this id.
  expect(document.getElementById("content")).toContainElement(
    screen.getByRole("main"),
  );

  const footer = screen.getByRole("contentinfo");
  expect(footer).toHaveTextContent("Game data and images from RAWG");
  expect(within(footer).getByRole("link", { name: "RAWG" })).toHaveAttribute(
    "href",
    "https://rawg.io",
  );
});

test("gives the Catalog its title and description", () => {
  expect(metadata.title).toEqual({
    default: "Vesper",
    template: "%s · Vesper",
  });
  expect(catalogMetadata.title).toBe("Catalog");
  expect(catalogMetadata.description).toBeTruthy();
});

test("starts every page with a link that skips the header", () => {
  const html = renderToStaticMarkup(
    <RootLayout params={Promise.resolve({})}>
      <main />
    </RootLayout>,
  );
  render(<div dangerouslySetInnerHTML={{ __html: html }} />);

  const [first] = screen.getAllByRole("link");
  expect(first).toHaveTextContent("Skip to content");
  expect(first).toHaveAttribute("href", "#content");
});
