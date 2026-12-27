import { render, screen } from "@testing-library/react";
import Link from "next/link";
import { beforeEach, expect, test, vi } from "vitest";
import { NavigationFocus } from "./navigation-focus";

const address = { pathname: "/", search: "" };

vi.mock("next/navigation", () => ({
  usePathname: () => address.pathname,
  useSearchParams: () => new URLSearchParams(address.search),
}));

beforeEach(() => {
  Object.assign(address, { pathname: "/", search: "" });
  // jsdom has no layout, so it does not have this method.
  Element.prototype.checkVisibility = function () {
    return !this.closest("[hidden]");
  };
});

function Site({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavigationFocus targetId="content" />
      <Link href="/games">Catalog</Link>
      <div id="content" data-testid="content" tabIndex={-1}>
        {children}
      </div>
    </>
  );
}

const link = <Link href="/games/portal-2">Portal 2</Link>;

test("does not move the focus when the site opens", () => {
  render(<Site>{link}</Site>);

  expect(document.body).toHaveFocus();
});

test.each([
  ["path", { pathname: "/games/portal-2" }],
  ["parameters", { search: "page=2" }],
])(
  "moves the focus to the content when a new %s removes the focused link",
  (_, next) => {
    const { rerender } = render(<Site>{link}</Site>);
    screen.getByRole("link", { name: "Portal 2" }).focus();

    Object.assign(address, next);
    rerender(<Site>The next page</Site>);

    expect(screen.getByTestId("content")).toHaveFocus();
  },
);

test("moves the focus when the previous page is hidden and not removed", () => {
  const { rerender } = render(
    <Site>
      <div>{link}</div>
    </Site>,
  );
  screen.getByRole("link", { name: "Portal 2" }).focus();

  address.pathname = "/games/portal-2";
  rerender(
    <Site>
      <div hidden>{link}</div>
    </Site>,
  );

  expect(screen.getByTestId("content")).toHaveFocus();
});

test("leaves the focus on a control that stays on the page", () => {
  const { rerender } = render(<Site>{link}</Site>);
  const headerLink = screen.getByRole("link", { name: "Catalog" });
  headerLink.focus();

  address.pathname = "/games";
  rerender(<Site>The next page</Site>);

  expect(headerLink).toHaveFocus();
});
