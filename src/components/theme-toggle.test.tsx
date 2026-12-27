import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "next-themes";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ThemeToggle } from "./theme-toggle";

// jsdom has no matchMedia, which next-themes uses to read the system theme.
function setSystemTheme(theme: "light" | "dark") {
  vi.stubGlobal("matchMedia", () => ({
    matches: theme === "dark",
    addListener: () => {},
    removeListener: () => {},
  }));
}

function renderToggle() {
  render(
    <ThemeProvider attribute="class">
      <ThemeToggle />
    </ThemeProvider>,
  );
  return screen.getByRole("button");
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = "";
});

afterEach(() => vi.unstubAllGlobals());

test("follows the system theme until the user picks one", () => {
  setSystemTheme("dark");
  renderToggle();

  expect(document.documentElement).toHaveClass("dark");
});

test("remembers a theme that differs from the system theme", () => {
  setSystemTheme("light");
  const button = renderToggle();

  fireEvent.click(button);

  expect(document.documentElement).toHaveClass("dark");
  expect(localStorage.getItem("theme")).toBe("dark");
});

test("follows the system again when toggled back to it", () => {
  setSystemTheme("light");
  const button = renderToggle();

  fireEvent.click(button);
  fireEvent.click(button);

  expect(document.documentElement).toHaveClass("light");
  expect(localStorage.getItem("theme")).toBe("system");
});
