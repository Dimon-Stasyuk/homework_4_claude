import { expect, test } from "vitest";
import robots from "./robots";

test("closes only catalog addresses with parameters to crawlers", () => {
  // A rule matches every address that starts with it.
  expect(robots()).toEqual({
    rules: { userAgent: "*", allow: "/", disallow: "/games?" },
  });
});
