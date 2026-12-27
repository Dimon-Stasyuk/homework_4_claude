import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { RequestFailed } from "./request-failed";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

beforeEach(() => refresh.mockReset());

test("loads the page data again after a click on Try again", () => {
  render(<RequestFailed />);

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(refresh).toHaveBeenCalledTimes(1);
});

test("says that it loads while it tries again", async () => {
  let finish: () => void = () => {};
  refresh.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
  render(<RequestFailed />);

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(
    await screen.findByRole("button", { name: "Loading…" }),
  ).toHaveAttribute("aria-disabled", "true");

  // The alert around the button must not announce its new label.
  expect(screen.getByRole("button")).toHaveAttribute("aria-live", "off");

  await act(async () => finish());
  expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
});
