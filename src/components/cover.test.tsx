import { fireEvent, render } from "@testing-library/react";
import { expect, test } from "vitest";
import { Cover } from "./cover";

test("replaces a cover that fails to load with a placeholder", () => {
  const { container } = render(
    <Cover src="https://media.rawg.io/media/games/a.jpg" sizes="100vw" />,
  );

  fireEvent.error(container.querySelector("img")!);

  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("svg")).toBeInTheDocument();
});
