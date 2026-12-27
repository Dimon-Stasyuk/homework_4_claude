import "server-only";
import { cacheLife } from "next/cache";

const API_URL = "https://api.rawg.io/api";
const TIMEOUT_MS = 8_000;
/** The mosaic in GameGrid is built for this number of games. */
export const CATALOG_PAGE_SIZE = 21;

/** Covers from any other place would make next/image throw. See next.config.ts. */
const COVER_URL_PREFIX = "https://media.rawg.io/media/";

/** What a game card shows. A fact that RAWG does not have is null. */
export type GameSummary = {
  slug: string;
  name: string;
  cover: string | null;
  genre: string | null;
  year: string | null;
  rating: number | null;
};

export type CatalogResult = { ok: true; games: GameSummary[] } | { ok: false };

type RawgGame = {
  slug: string;
  name: string;
  released?: string | null;
  background_image?: string | null;
  rating?: number | null;
  ratings_count?: number | null;
  genres?: { name: string }[] | null;
};

/** Gets the 21 most popular games of the Catalog. */
export async function searchCatalog(): Promise<CatalogResult> {
  try {
    return { ok: true, games: await fetchPopularGames() };
  } catch {
    // The cause is already in the log.
    return { ok: false };
  }
}

// Failures are thrown, not returned: Next.js does not cache a function that
// throws, so a failure cannot replace good data or stay for 24 hours.
async function fetchPopularGames(): Promise<GameSummary[]> {
  "use cache: remote";
  cacheLife("days");

  return requestGames({
    ordering: "-added",
    page_size: String(CATALOG_PAGE_SIZE),
  });
}

async function requestGames(
  params: Record<string, string>,
): Promise<GameSummary[]> {
  const { path, status, body } = await request("/games", params);
  const results = (body as { results?: RawgGame[] } | null)?.results;
  if (!Array.isArray(results)) {
    throw failure(`invalid response, status ${status}, path ${path}`);
  }
  return results.map(toGameSummary);
}

/**
 * Sends one request to RAWG. The URL contains the key, so neither the URL nor
 * an error from `fetch` may leave this function.
 */
async function request(endpoint: string, params: Record<string, string>) {
  const key = process.env.RAWG_API_KEY;
  if (!key) {
    throw failure("RAWG_API_KEY is not set");
  }

  const url = new URL(API_URL + endpoint);
  url.search = new URLSearchParams({ ...params, key }).toString();
  const path = url.pathname;

  // The timer also covers the body, which can stall after the headers.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let status: number | undefined;
  try {
    const response = await fetch(url, { signal: controller.signal });
    status = response.status;
    if (response.ok) {
      return { path, status, body: (await response.json()) as unknown };
    }
  } catch (error) {
    if (controller.signal.aborted) {
      throw failure(`timeout, path ${path}`);
    }
    if (error instanceof SyntaxError) {
      throw failure(`invalid response, status ${status}, path ${path}`);
    }
    throw failure(`network error, path ${path}`);
  } finally {
    clearTimeout(timer);
  }
  throw failure(`bad status, status ${status}, path ${path}`);
}

/** Logs a failure and returns an error to throw. Pass only text without the key. */
function failure(reason: string) {
  const message = `RAWG request failed: ${reason}`;
  console.error(message);
  const error = new Error(message);
  // Next.js logs the error again in production. Keep file paths out of that log.
  error.stack = message;
  return error;
}

function toGameSummary(game: RawgGame): GameSummary {
  const cover = game.background_image;
  return {
    slug: game.slug,
    name: game.name,
    cover: cover?.startsWith(COVER_URL_PREFIX) ? cover : null,
    genre: game.genres?.[0]?.name ?? null,
    year: game.released?.slice(0, 4) ?? null,
    rating: game.ratings_count && game.rating ? game.rating : null,
  };
}
