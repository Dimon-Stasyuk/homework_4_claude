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

test.each(["light", "dark"] as const)(
  "follows the %s system theme until the user picks one",
  (system) => {
    setSystemTheme(system);
    renderToggle();

    expect(document.documentElement).toHaveClass(system);
    expect(localStorage.getItem("theme")).toBeNull();
  },
);

test.each([
  ["light", "dark"],
  ["dark", "light"],
] as const)(
  "with a %s system theme, stores the picked theme itself",
  (system, opposite) => {
    setSystemTheme(system);
    const button = renderToggle();

    fireEvent.click(button);
    expect(document.documentElement).toHaveClass(opposite);
    expect(localStorage.getItem("theme")).toBe(opposite);

    fireEvent.click(button);
    expect(document.documentElement).toHaveClass(system);
    expect(localStorage.getItem("theme")).toBe(system);
  },
);

test("keeps the picked theme when the system theme differs", () => {
  localStorage.setItem("theme", "light");
  setSystemTheme("dark");
  renderToggle();

  expect(document.documentElement).toHaveClass("light");
});
