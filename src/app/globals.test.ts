import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  contrast,
  LINE_PAIRS,
  readTokens,
  TEXT_PAIRS,
} from "./styleguide/tokens";

const tokens = readTokens();

describe.each(["light", "dark"] as const)("%s theme", (theme) => {
  test.each(TEXT_PAIRS)("text on %s in %s is readable", (surface, text) => {
    const ratio = contrast(tokens[theme][surface], tokens[theme][text]);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  test.each(LINE_PAIRS)("on %s, %s is visible", (surface, line) => {
    const ratio = contrast(tokens[theme][surface], tokens[theme][line]);
    expect(ratio).toBeGreaterThanOrEqual(3);
  });

  test("DESIGN.md lists the same colors", () => {
    const design = readFileSync("DESIGN.md", "utf8").replaceAll("\r\n", "\n");
    const block = new RegExp(`\\n  ${theme}:\\n((?:    .+\\n)+)`).exec(design);
    const documented = Object.fromEntries(
      [...(block?.[1] ?? "").matchAll(/([\w-]+): "(#\w+)"/g)].map((match) => [
        match[1],
        match[2],
      ]),
    );
    expect(documented).toEqual(tokens[theme]);
  });
});
