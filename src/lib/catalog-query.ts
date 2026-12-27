/** What the address of the Catalog asks for. */
export type CatalogQuery = {
  /** The name to search for. Empty when there is no search. */
  search: string;
  /** A RAWG genre slug, not checked. Empty when there is no filter. */
  genre: string;
  /** Starts from 1. */
  page: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

export const SEARCH_MAX_LENGTH = 100;

/** Trims the search text and limits its length. */
export function toSearch(text: string) {
  // The cut can leave a space or half of an emoji at the end.
  return text
    .trim()
    .slice(0, SEARCH_MAX_LENGTH)
    .replace(/[\uD800-\uDBFF]$/, "")
    .trimEnd();
}

export function parseCatalogQuery(params: SearchParams): CatalogQuery {
  return {
    search: toSearch(first(params.search)),
    genre: first(params.genre).trim(),
    page: toPage(first(params.page)),
  };
}

/** The address of a Catalog page. Default values stay out of it. */
export function catalogHref({ search, genre, page }: CatalogQuery) {
  const params = new URLSearchParams();
  if (search) {
    params.set("search", search);
  }
  if (genre) {
    params.set("genre", genre);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  return params.size ? (`/games?${params}` as const) : "/games";
}

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function toPage(text: string) {
  // A larger number would lose precision. It is past the end in any case.
  return /^[1-9]\d*$/.test(text)
    ? Math.min(Number(text), Number.MAX_SAFE_INTEGER)
    : 1;
}
