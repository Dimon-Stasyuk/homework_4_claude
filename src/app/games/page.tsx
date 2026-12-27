import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogNavigation } from "@/components/catalog-navigation";
import { CatalogPages } from "@/components/catalog-pages";
import { CatalogSearch } from "@/components/catalog-search";
import { GameGrid, GameGridSkeleton } from "@/components/game-grid";
import {
  GenreFilterLoader,
  GenreFilterSkeleton,
} from "@/components/genre-filter";
import { NoGamesFound } from "@/components/no-games-found";
import { RequestFailed } from "@/components/request-failed";
import {
  catalogHref,
  type CatalogQuery,
  parseCatalogQuery,
} from "@/lib/catalog-query";
import { type CatalogResult, getGenres, searchCatalog } from "@/lib/rawg";

type Props = PageProps<"/games">;

export const metadata: Metadata = {
  title: "Catalog",
  description: "Browse popular video games with their genre, year and rating.",
};

export default function CatalogPage({ searchParams }: Props) {
  const query = searchParams.then(parseCatalogQuery);
  // The games and their announcement share one request, also when it fails. The
  // address is known only at request time, so the build needs neither the key
  // nor RAWG.
  const result = query.then(searchCatalog);

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 pt-6 pb-24 md:px-12">
      <h1 className="text-title">Catalog</h1>
      <CatalogNavigation>
        <Suspense
          fallback={
            <CatalogSearch query={{ search: "", genre: "", page: 1 }} />
          }
        >
          <SearchFromAddress query={query} />
        </Suspense>
        <Suspense fallback={<GenreFilterSkeleton />}>
          <GenresFromAddress query={query} />
        </Suspense>
      </CatalogNavigation>
      {/* Stays in the page: screen readers can miss a live region that is new. */}
      <div aria-live="polite" className="sr-only">
        <Suspense fallback={null}>
          <AnnouncementFromAddress query={query} result={result} />
        </Suspense>
      </div>
      <Suspense fallback={<GameGridSkeleton />}>
        <ResultsFromAddress query={query} result={result} />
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

  return <GenreFilterLoader genres={getGenres()} query={current} />;
}

type ResultProps = {
  query: Promise<CatalogQuery>;
  result: Promise<CatalogResult>;
};

async function AnnouncementFromAddress({ query, result }: ResultProps) {
  return (
    // The new key empties the region, so that the same text is announced again.
    <Suspense key={catalogHref(await query)} fallback={null}>
      <Announcement result={result} />
    </Suspense>
  );
}

/** Loading and failures have their own live regions, so this leaves them out. */
async function Announcement({ result }: Pick<ResultProps, "result">) {
  const current = await result;

  if (!current.ok) {
    return null;
  }
  const count = current.games.length;
  if (count === 0) {
    return "No games found";
  }
  return count === 1 ? "1 game shown" : `${count} games shown`;
}

async function ResultsFromAddress({ query, result }: ResultProps) {
  const current = await query;

  return (
    // Without a new key, the old games would stay while the new ones load.
    <Suspense key={catalogHref(current)} fallback={<GameGridSkeleton />}>
      <CatalogResults query={current} result={result} />
    </Suspense>
  );
}

async function CatalogResults({
  query,
  result: pending,
}: {
  query: CatalogQuery;
  result: Promise<CatalogResult>;
}) {
  const result = await pending;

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
