"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, systemTheme, setTheme } = useTheme();

  function toggle() {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    // Going back to the system theme clears the override instead of pinning it.
    setTheme(next === systemTheme ? "system" : next);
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
