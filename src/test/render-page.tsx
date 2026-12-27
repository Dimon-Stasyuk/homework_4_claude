import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { renderToReadableStream } from "react-dom/server.edge";

/** Renders a page on the server, waits for the data and returns the HTML. */
export async function renderPage(page: ReactNode) {
  // The size limit keeps React from moving long content into a hidden element.
  const stream = await renderToReadableStream(page, {
    progressiveChunkSize: Infinity,
  });
  await stream.allReady;
  const html = await new Response(stream).text();
  render(<div dangerouslySetInnerHTML={{ __html: html }} />);
  return html;
}

/** Renders only what a visitor sees before the data arrives. */
export async function renderPageShell(page: ReactNode) {
  const stream = await renderToReadableStream(page);
  // The shell can take several chunks. Read them until the page waits for data.
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let html = "";
  const collect = async () => {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        return;
      }
      html += decoder.decode(value, { stream: true });
    }
  };
  void collect();
  await new Promise((resolve) => setTimeout(resolve, 20));
  render(<div dangerouslySetInnerHTML={{ __html: html }} />);
  return stream;
}
