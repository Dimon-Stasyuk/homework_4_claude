import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Theme = "light" | "dark";
type Tokens = Record<string, string>;

/** Text pairs, as [surface, text]. Each needs a contrast of at least 4.5:1. */
export const TEXT_PAIRS = [
  ["background", "foreground"],
  ["background", "muted-foreground"],
  ["background", "destructive"],
  ["card", "card-foreground"],
  ["card", "muted-foreground"],
  ["card", "destructive"],
  ["popover", "popover-foreground"],
  ["primary", "primary-foreground"],
  ["secondary", "secondary-foreground"],
  ["muted", "foreground"],
  ["muted", "muted-foreground"],
  ["accent", "accent-foreground"],
] as const;

/** Control outlines and focus, as [surface, line]. Each needs at least 3:1. */
export const LINE_PAIRS = [
  ["background", "input"],
  ["card", "input"],
  ["background", "ring"],
  ["card", "ring"],
] as const;

/** Reads the color tokens from globals.css, so that nothing has to repeat them. */
export function readTokens(): Record<Theme, Tokens> {
  const css = readFileSync(
    join(process.cwd(), "src", "app", "globals.css"),
    "utf8",
  );
  return {
    light: parseBlock(css, /:root,\s*\.light \{([^}]*)\}/),
    dark: parseBlock(css, /\n\.dark \{([^}]*)\}/),
  };
}

function parseBlock(css: string, pattern: RegExp): Tokens {
  const body = pattern.exec(css)?.[1];
  if (!body) {
    throw new Error(`globals.css has no block that matches ${pattern}`);
  }
  return Object.fromEntries(
    [...body.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((match) => [
      match[1],
      match[2],
    ]),
  );
}

/** WCAG contrast ratio of two #rrggbb colors. */
export function contrast(a: string, b: string): number {
  const [darker, lighter] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (lighter + 0.05) / (darker + 0.05);
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
