import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { GameGrid, GameGridSkeleton } from "@/components/game-grid";
import { RequestFailed } from "@/components/request-failed";
import { searchCatalog } from "@/lib/rawg";

export const metadata: Metadata = {
  title: "Catalog",
  description: "Browse popular video games with their genre, year and rating.",
};

export default function CatalogPage() {
  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 pt-6 pb-24 md:px-12">
      <h1 className="text-title">Catalog</h1>
      <Suspense fallback={<GameGridSkeleton />}>
        <CatalogResults />
      </Suspense>
    </main>
  );
}

async function CatalogResults() {
  // Load at request time, so that the build needs neither the key nor RAWG.
  await connection();
  const result = await searchCatalog();

  return result.ok ? <GameGrid games={result.games} /> : <RequestFailed />;
}
