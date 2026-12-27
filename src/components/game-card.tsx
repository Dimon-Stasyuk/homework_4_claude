import { StarIcon } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import type { GameSummary } from "@/lib/rawg";
import { Cover, type CoverProps } from "./cover";

type GameCardProps = {
  game: GameSummary;
  /** One level below the heading that the card stands under. */
  heading: "h2" | "h3";
} & Omit<CoverProps, "src">;

export function GameCard({
  game,
  heading: Heading,
  ...coverProps
}: GameCardProps) {
  const facts = [game.genre, game.year].filter(Boolean).join(", ");

  return (
    <Link href={`/games/${game.slug}`} className="group block rounded-lg">
      <article className="flex flex-col gap-2.5">
        <Cover src={game.cover} {...coverProps} />
        <div className="flex flex-col gap-1">
          <Heading className="text-body leading-snug wrap-break-word underline-offset-4 group-hover:underline">
            {game.name}
          </Heading>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
            {facts ? <p className="text-muted-foreground">{facts}</p> : null}
            {game.rating !== null ? (
              <p className="flex items-center gap-1.5 font-semibold">
                <StarIcon
                  aria-hidden
                  className="size-4 fill-accent text-accent"
                />
                <span className="sr-only">Rated</span> {game.rating.toFixed(1)}
              </p>
            ) : null}
          </div>
        </div>
      </article>
    </Link>
  );
}

/** The shape of a card. Hide it from screen readers and announce the loading once. */
export function GameCardSkeleton() {
  return (
    <div className="flex flex-col gap-2.5">
      <Skeleton className="aspect-video w-full rounded-lg" />
      <Skeleton className="h-6 w-3/5" />
      <Skeleton className="h-4 w-2/5" />
    </div>
  );
}
