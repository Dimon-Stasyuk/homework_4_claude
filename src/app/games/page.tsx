import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogPages } from "@/components/catalog-pages";
import { CatalogSearch } from "@/components/catalog-search";
import { GameGrid, GameGridSkeleton } from "@/components/game-grid";
import {
  GenreFilter,
  GenreFilterSkeleton,
  GenresFailed,
} from "@/components/genre-filter";
import { NoGamesFound } from "@/components/no-games-found";
import { RequestFailed } from "@/components/request-failed";
import {
  catalogHref,
  type CatalogQuery,
  parseCatalogQuery,
} from "@/lib/catalog-query";
import { getGenres, searchCatalog } from "@/lib/rawg";

type Props = PageProps<"/games">;

export const metadata: Metadata = {
  title: "Catalog",
  description: "Browse popular video games with their genre, year and rating.",
};

export default function CatalogPage({ searchParams }: Props) {
  const query = searchParams.then(parseCatalogQuery);

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 pt-6 pb-24 md:px-12">
      <h1 className="text-title">Catalog</h1>
      <Suspense
        fallback={<CatalogSearch query={{ search: "", genre: "", page: 1 }} />}
      >
        <SearchFromAddress query={query} />
      </Suspense>
      <Suspense fallback={<GenreFilterSkeleton />}>
        <GenresFromAddress query={query} />
      </Suspense>
      <Suspense fallback={<GameGridSkeleton />}>
        <ResultsFromAddress query={query} />
      </Suspense>
    </main>
  );
}

async function SearchFromAddress({ query }: { query: Promise<CatalogQuery> }) {
  return <CatalogSearch query={await query} />;
}

async function GenresFromAddress({ query }: { query: Promise<CatalogQuery> }) {
  // The address comes first: without it, the build would ask RAWG for the genres.
  const current = await query;
  const result = await getGenres();

  return result.ok ? (
    <GenreFilter genres={result.genres} query={current} />
  ) : (
    <GenresFailed />
  );
}

async function ResultsFromAddress({ query }: { query: Promise<CatalogQuery> }) {
  const current = await query;

  return (
    // Without a new key, the old games would stay while the new ones load.
    <Suspense key={catalogHref(current)} fallback={<GameGridSkeleton />}>
      <CatalogResults query={current} />
    </Suspense>
  );
}

// The address is known only at request time, so the build needs neither the key
// nor RAWG.
async function CatalogResults({ query }: { query: CatalogQuery }) {
  const result = await searchCatalog(query);

  if (!result.ok) {
    return <RequestFailed />;
  }
  if (result.games.length === 0) {
    return (
      <NoGamesFound>
        <h2>No games found</h2>
      </NoGamesFound>
    );
  }
  return (
    <div className="flex flex-col gap-12">
      <GameGrid games={result.games} />
      <CatalogPages query={query} hasNextPage={result.hasNextPage} />
    </div>
  );
}
