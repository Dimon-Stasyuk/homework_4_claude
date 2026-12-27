"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  // Store the chosen theme itself, so later system changes do not override it.
  function toggle() {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }

  // The server does not know the theme, so render both states and let CSS pick one.
  return (
    <Button variant="ghost" size="icon-lg" onClick={toggle}>
      <MoonIcon className="dark:hidden" />
      <SunIcon className="hidden dark:block" />
      <span className="sr-only dark:hidden">Switch to dark theme</span>
      <span className="sr-only not-dark:hidden">Switch to light theme</span>
    </Button>
  );
}
