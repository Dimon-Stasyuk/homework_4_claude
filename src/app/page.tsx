import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PicksStrip, PicksStripSkeleton } from "@/components/picks-strip";
import { RequestFailed } from "@/components/request-failed";
import { Welcome, WelcomeCover } from "@/components/welcome";
import { getPicks, type PicksResult } from "@/lib/rawg";

// The title is the default one from the layout: "Vesper".
export const metadata: Metadata = {
  description:
    "Find your next video game: see popular new releases, search the catalog by name or browse it by genre.",
};

export default function HomePage() {
  // The cover and the strip share one request, also when it fails.
  const picks = loadPicks();

  return (
    <main className="flex flex-col gap-6 pb-24">
      <Welcome
        cover={
          <Suspense fallback={null}>
            <FirstPickCover picks={picks} />
          </Suspense>
        }
      >
        <h1>Find your next game</h1>
      </Welcome>
      <section
        aria-labelledby="picks"
        className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 md:px-12"
      >
        <h2 id="picks" className="text-heading">
          Popular in the last 12 months
        </h2>
        <Suspense fallback={<PicksStripSkeleton />}>
          <Picks picks={picks} />
        </Suspense>
      </section>
    </main>
  );
}

async function loadPicks() {
  // Load at request time, so that the build needs neither the key nor RAWG.
  await connection();
  return getPicks();
}

async function FirstPickCover({ picks }: { picks: Promise<PicksResult> }) {
  const result = await picks;
  const cover = result.ok ? result.games[0].cover : null;

  return cover ? <WelcomeCover src={cover} /> : null;
}

async function Picks({ picks }: { picks: Promise<PicksResult> }) {
  const result = await picks;

  return result.ok ? <PicksStrip games={result.games} /> : <RequestFailed />;
}
