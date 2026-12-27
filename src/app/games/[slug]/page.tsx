import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { GameDetails, GameDetailsSkeleton } from "@/components/game-details";
import { GameNotFound } from "@/components/game-not-found";
import { RequestFailed } from "@/components/request-failed";
import { getGame } from "@/lib/rawg";

type Props = PageProps<"/games/[slug]">;

const DESCRIPTION_LENGTH = 160;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const result = await getGame(slug);

  switch (result.status) {
    case "found": {
      const { name, description } = result.game;
      return {
        title: name,
        description: description.length
          ? shorten(description[0])
          : `See the release date, platforms and ratings of ${name}.`,
      };
    }
    case "not-found":
      return { title: "Game not found", robots: { index: false } };
    default:
      return { title: "Game details" };
  }
}

export default function GamePage({ params }: Props) {
  return (
    <main className="mx-auto max-w-5xl px-5 pt-6 pb-24 md:px-12">
      <Suspense fallback={<GameDetailsSkeleton />}>
        <GameContent params={params} />
      </Suspense>
    </main>
  );
}

async function GameContent({ params }: Pick<Props, "params">) {
  // Load at request time, so that the build needs neither the key nor RAWG.
  await connection();
  const { slug } = await params;
  const result = await getGame(slug);

  switch (result.status) {
    case "found":
      return <GameDetails game={result.game} />;
    case "moved":
      return permanentRedirect(`/games/${result.slug}`);
    case "not-found":
      return (
        <GameNotFound>
          <h1>Game not found</h1>
        </GameNotFound>
      );
    case "failed":
      return (
        <RequestFailed>
          <h1 className="text-heading font-normal">
            We couldn&apos;t load this game
          </h1>
        </RequestFailed>
      );
  }
}

/** Cuts a text for the description tag at the end of a word. */
function shorten(text: string) {
  if (text.length <= DESCRIPTION_LENGTH) {
    return text;
  }
  return `${text.slice(0, DESCRIPTION_LENGTH).replace(/\s+\S*$/, "")}…`;
}
