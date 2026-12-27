import "server-only";
import { cacheLife } from "next/cache";
import { cache } from "react";
import type { CatalogQuery } from "./catalog-query";
import { htmlToParagraphs } from "./html-to-paragraphs";

const API_URL = "https://api.rawg.io/api";
const TIMEOUT_MS = 8_000;
/** The mosaic in GameGrid is built for this number of games. */
export const CATALOG_PAGE_SIZE = 21;
export const PICKS_COUNT = 8;

/** Keeps a slug from an address, such as "..", from changing the RAWG path. */
const SLUG = /^[\w-]+$/;

/** RAWG reads a number as the id of a genre, so the filter would not show it. */
const GENRE_SLUG = /^(?!\d+$)[\w-]+$/;

/**
 * For a 404. Gone after one hour: the "hours" profile could serve it for a day.
 * Next.js requires `expire` to be longer than `revalidate`.
 */
const NOT_FOUND_LIFE = { stale: 300, revalidate: 3599, expire: 3600 };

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

export type Genre = { slug: string; name: string };

export type GenresResult = { ok: true; genres: Genre[] } | { ok: false };

type GamesPage = { games: GameSummary[]; hasNextPage: boolean };

export type PicksResult = { ok: true; games: GameSummary[] } | { ok: false };

export type CatalogResult = ({ ok: true } & GamesPage) | { ok: false };

/** What the details page shows. A fact that RAWG does not have is null or empty. */
export type GameDetails = {
  name: string;
  cover: string | null;
  /** Plain text. A paragraph can contain line breaks. */
  description: string[];
  genres: string[];
  platforms: string[];
  /** An ISO date, such as "2011-04-18". */
  released: string | null;
  rating: number | null;
  metacritic: number | null;
  developers: string[];
  publishers: string[];
  ageRating: string | null;
  website: string | null;
};

export type GameResult =
  | { status: "found"; game: GameDetails }
  /** RAWG renamed the slug. The game is at the new one. */
  | { status: "moved"; slug: string }
  | { status: "not-found" }
  | { status: "failed" };

type Named = { name: string };

type RawgGame = {
  slug: string;
  name: string;
  released?: string | null;
  background_image?: string | null;
  rating?: number | null;
  ratings_count?: number | null;
  genres?: Named[] | null;
};

type RawgGameDetails = RawgGame & {
  description?: string | null;
  metacritic?: number | null;
  website?: string | null;
  platforms?: { platform: Named }[] | null;
  developers?: Named[] | null;
  publishers?: Named[] | null;
  esrb_rating?: Named | null;
};

/** Gets the Picks: the most popular games released in the last 12 months. */
export async function getPicks(): Promise<PicksResult> {
  try {
    return { ok: true, games: await fetchPicks() };
  } catch {
    // The cause is already in the log.
    return { ok: false };
  }
}

/**
 * Gets one page of the Catalog, 21 games at most. Without a search, the most
 * popular games come first. A page past the end and an unknown genre have no
 * games.
 */
export async function searchCatalog({
  search,
  genre,
  page,
}: CatalogQuery): Promise<CatalogResult> {
  if (genre && !GENRE_SLUG.test(genre)) {
    return { ok: true, games: [], hasNextPage: false };
  }
  try {
    return { ok: true, ...(await fetchCatalogPage(search, genre, page)) };
  } catch {
    // The cause is already in the log.
    return { ok: false };
  }
}

/** Gets all genres of RAWG, for the filter of the Catalog. */
export async function getGenres(): Promise<GenresResult> {
  try {
    return { ok: true, genres: await fetchGenres() };
  } catch {
    // The cause is already in the log.
    return { ok: false };
  }
}

/**
 * Gets one game by its slug. The title and the body of a page both call this:
 * `cache` makes them share one request, also when it fails.
 */
export const getGame = cache(async (slug: string): Promise<GameResult> => {
  if (!SLUG.test(slug)) {
    return { status: "not-found" };
  }
  try {
    return await fetchGame(slug);
  } catch {
    // The cause is already in the log.
    return { status: "failed" };
  }
});

// Failures are thrown, not returned: Next.js does not cache a function that
// throws, so a failure cannot replace good data or stay for 24 hours.
async function fetchPicks(): Promise<GameSummary[]> {
  "use cache: remote";
  cacheLife("days");

  // The date is read here, not passed in: as a part of the cache key it would
  // drop the old Picks at midnight, before the new ones are known to load.
  const to = new Date();
  const from = new Date(to);
  from.setUTCFullYear(to.getUTCFullYear() - 1);

  const { path, status, body } = await request("/games", {
    dates: `${toIsoDate(from)},${toIsoDate(to)}`,
    ordering: "-added",
    page_size: String(PICKS_COUNT),
  });
  const list = body as { results?: RawgGame[] } | null;
  // An empty list would leave the home page bare for a day, so it is a failure.
  if (!Array.isArray(list?.results) || list.results.length === 0) {
    throw failure(`invalid response, status ${status}, path ${path}`);
  }
  return list.results.map(toGameSummary);
}

async function fetchCatalogPage(
  search: string,
  genre: string,
  page: number,
): Promise<GamesPage> {
  "use cache: remote";

  const { path, status, body } = await request("/games", {
    // Any `ordering` would replace RAWG's own order, which puts the best match first.
    ...(search ? { search } : { ordering: "-added" }),
    ...(genre ? { genres: genre } : {}),
    ...(page > 1 ? { page: String(page) } : {}),
    page_size: String(CATALOG_PAGE_SIZE),
  });
  // RAWG answers a page past the end with status 404 and "Invalid page.", also
  // when the search finds nothing. The first page always exists.
  if (status === 404 && page > 1) {
    cacheLife(NOT_FOUND_LIFE);
    return { games: [], hasNextPage: false };
  }
  cacheLife("days");

  const list = body as { results?: RawgGame[]; next?: string | null } | null;
  if (!Array.isArray(list?.results)) {
    throw failure(`invalid response, status ${status}, path ${path}`);
  }
  // The `next` link contains the key, so only its presence may leave this function.
  return {
    games: list.results.map(toGameSummary),
    hasNextPage: Boolean(list.next),
  };
}

async function fetchGenres(): Promise<Genre[]> {
  "use cache: remote";
  cacheLife("weeks");

  // RAWG has 19 genres. The page size leaves room for more.
  const { path, status, body } = await request("/genres", { page_size: "40" });
  const list = body as { results?: Genre[] } | null;
  // An empty list would hide the filter for a week, so it counts as a failure.
  if (!Array.isArray(list?.results) || list.results.length === 0) {
    throw failure(`invalid response, status ${status}, path ${path}`);
  }
  return list.results.map(({ slug, name }) => ({ slug, name }));
}

async function fetchGame(slug: string): Promise<GameResult> {
  "use cache: remote";

  const { path, status, body } = await request(`/games/${slug}`);
  if (status === 404) {
    cacheLife(NOT_FOUND_LIFE);
    return { status: "not-found" };
  }
  cacheLife("days");

  const game = body as
    (Partial<RawgGameDetails> & { redirect?: boolean }) | null;
  if (
    game?.redirect &&
    game.slug &&
    game.slug !== slug &&
    SLUG.test(game.slug)
  ) {
    return { status: "moved", slug: game.slug };
  }
  if (!game?.name) {
    throw failure(`invalid response, status ${status}, path ${path}`);
  }
  return { status: "found", game: toGameDetails(game as RawgGameDetails) };
}

/**
 * Sends one request to RAWG. Returns a 404 without a body, because it can be an
 * expected answer, and throws for every other bad status.
 *
 * The URL contains the key, so neither the URL nor an error from `fetch` may
 * leave this function.
 */
async function request(endpoint: string, params: Record<string, string> = {}) {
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
    if (status === 404) {
      return { path, status, body: null };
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

function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function toGameSummary(game: RawgGame): GameSummary {
  return {
    slug: game.slug,
    name: game.name,
    cover: toCover(game),
    genre: game.genres?.[0]?.name ?? null,
    year: game.released?.slice(0, 4) ?? null,
    rating: toRating(game),
  };
}

function toGameDetails(game: RawgGameDetails): GameDetails {
  return {
    name: game.name,
    cover: toCover(game),
    description: htmlToParagraphs(game.description ?? ""),
    genres: toNames(game.genres),
    platforms: toNames(game.platforms?.map(({ platform }) => platform)),
    released: game.released ?? null,
    rating: toRating(game),
    metacritic: game.metacritic ?? null,
    developers: toNames(game.developers),
    publishers: toNames(game.publishers),
    ageRating: game.esrb_rating?.name ?? null,
    website: toWebsite(game.website),
  };
}

function toCover({ background_image: cover }: RawgGame) {
  return cover?.startsWith(COVER_URL_PREFIX) ? cover : null;
}

function toRating({ rating, ratings_count }: RawgGame) {
  return ratings_count && rating ? rating : null;
}

/** Lets through only web links: a link such as `javascript:` would run code. */
function toWebsite(website: string | null | undefined) {
  return website && /^https?:\/\//i.test(website) && URL.canParse(website)
    ? website
    : null;
}

function toNames(items: Named[] | null | undefined) {
  return (items ?? []).map(({ name }) => name);
}
