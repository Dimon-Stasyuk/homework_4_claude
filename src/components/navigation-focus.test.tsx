import { fireEvent, render, screen } from "@testing-library/react";
import Link from "next/link";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { NavigationFocus } from "./navigation-focus";

const address = { pathname: "/", search: "" };

vi.mock("next/navigation", () => ({
  usePathname: () => address.pathname,
  useSearchParams: () => new URLSearchParams(address.search),
}));

beforeEach(() => {
  Object.assign(address, { pathname: "/", search: "" });
  // jsdom has no layout: give every element that is not hidden one box.
  vi.spyOn(Element.prototype, "getClientRects").mockImplementation(function (
    this: Element,
  ) {
    const boxes = this.closest("[hidden]") ? [] : [new DOMRect()];
    return boxes as unknown as DOMRectList;
  });
});

afterEach(() => vi.restoreAllMocks());

function Site({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavigationFocus targetId="content" />
      <Link href="/games">Catalog</Link>
      <div id="content" data-testid="content">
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

// Otherwise a click on plain text would focus the content, and the next Tab
// would start from the top of the page.
test.each([
  ["loses the focus", (content: HTMLElement) => content.blur()],
  ["is clicked", (content: HTMLElement) => fireEvent.pointerDown(content)],
])("makes the content plain again when it %s", (_, act) => {
  const { rerender } = render(<Site>{link}</Site>);
  const content = screen.getByTestId("content");
  expect(content).not.toHaveAttribute("tabindex");

  screen.getByRole("link", { name: "Portal 2" }).focus();
  address.pathname = "/games/portal-2";
  rerender(<Site>The next page</Site>);
  expect(content).toHaveFocus();
  act(content);

  expect(content).not.toHaveAttribute("tabindex");
});
