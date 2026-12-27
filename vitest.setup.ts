import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, expect, vi } from "vitest";

// These work only inside a Next.js server, which tests do not start.
vi.mock("next/cache", () => ({ cacheLife: () => {} }));
vi.mock("next/server", () => ({ connection: async () => {} }));

// No test may reach the network. The code under test can catch the error, so
// the requests are also counted and checked after each test.
const unexpectedRequests: string[] = [];
globalThis.fetch = async (input) => {
  const url = new URL(input instanceof Request ? input.url : input);
  unexpectedRequests.push(url.origin + url.pathname);
  throw new Error("This request has no fake response");
};

beforeEach(() => {
  unexpectedRequests.length = 0;
});

// Automatic cleanup needs Vitest globals, which this project does not enable.
afterEach(cleanup);

afterEach(() => {
  expect(unexpectedRequests, "requests without a fake response").toEqual([]);
});
