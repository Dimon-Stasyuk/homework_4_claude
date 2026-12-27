import { StarIcon } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { GameDetails as Game } from "@/lib/rawg";
import { Cover } from "./cover";

// Without `grid-cols-1`, a very long word would make the page wider than a phone.
const COLUMNS =
  "grid grid-cols-1 items-start gap-10 md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_20rem]";

const DATE = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function GameDetails({ game }: { game: Game }) {
  return (
    <article className="flex flex-col gap-8">
      {game.cover ? <CoverGlow src={game.cover} /> : null}
      <Cover
        src={game.cover}
        sizes="(min-width: 64rem) 928px, 100vw"
        loading="eager"
        fetchPriority="high"
      />
      <div className={COLUMNS}>
        <div className="flex flex-col gap-6">
          <h1 className="text-title wrap-break-word">{game.name}</h1>
          {game.description.length > 0 ? (
            <div className="flex max-w-[60ch] flex-col gap-4 text-body wrap-break-word whitespace-pre-line">
              {game.description.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          ) : null}
        </div>
        <FactPanel game={game} />
      </div>
    </article>
  );
}

/** The facts of a game. A fact that is missing gets no row. */
export function FactPanel({
  game,
}: {
  game: Omit<Game, "name" | "cover" | "description">;
}) {
  return (
    <dl className="flex flex-col gap-5 rounded-lg bg-card p-5 text-card-foreground empty:hidden">
      {game.rating !== null ? (
        <Fact name="Rating">
          <dd className="flex items-center gap-1.5 font-semibold">
            <StarIcon aria-hidden className="size-4 fill-accent text-accent" />
            {game.rating.toFixed(1)}
          </dd>
        </Fact>
      ) : null}
      {game.metacritic !== null ? (
        <Fact name="Metacritic score">
          <dd className="font-semibold">{game.metacritic}</dd>
        </Fact>
      ) : null}
      {game.released ? (
        <Fact name="Release date">
          <dd>
            <time dateTime={game.released}>
              {DATE.format(new Date(game.released))}
            </time>
          </dd>
        </Fact>
      ) : null}
      {game.genres.length > 0 ? (
        <Fact name="Genres">
          {game.genres.map((genre) => (
            <Badge key={genre} variant="secondary" render={<dd />}>
              {genre}
            </Badge>
          ))}
        </Fact>
      ) : null}
      {game.platforms.length > 0 ? (
        <Fact name="Platforms">
          {game.platforms.map((platform) => (
            <Badge key={platform} variant="outline" render={<dd />}>
              {platform}
            </Badge>
          ))}
        </Fact>
      ) : null}
      {game.developers.length > 0 ? (
        <Fact name="Developers">
          <dd>{game.developers.join(", ")}</dd>
        </Fact>
      ) : null}
      {game.publishers.length > 0 ? (
        <Fact name="Publishers">
          <dd>{game.publishers.join(", ")}</dd>
        </Fact>
      ) : null}
      {game.ageRating ? (
        <Fact name="Age rating">
          <dd>{game.ageRating}</dd>
        </Fact>
      ) : null}
      {game.website ? (
        <Fact name="Official website">
          <dd className="min-w-0 wrap-anywhere">
            <a
              href={game.website}
              className="underline underline-offset-4 hover:decoration-2"
            >
              {new URL(game.website).hostname.replace(/^www\./, "")}
            </a>
          </dd>
        </Fact>
      ) : null}
    </dl>
  );
}

function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-x-2 gap-y-1.5">
      <dt className="w-full text-sm text-muted-foreground">{name}</dt>
      {children}
    </div>
  );
}

/**
 * A blurred copy of the cover behind the top of the page. At this opacity,
 * `foreground` text keeps a contrast of 4.5:1 over any picture in both themes.
 * The glow fades out before the footer, which has `muted-foreground` text.
 */
function CoverGlow({ src }: { src: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] overflow-hidden mask-b-from-40% opacity-30 md:h-[56rem]"
    >
      {/* The tiny size makes every screen take the smallest width. */}
      <Image
        src={src}
        alt=""
        fill
        sizes="1px"
        className="scale-125 object-cover blur-3xl"
      />
    </div>
  );
}

export function GameDetailsSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading the game</span>
      <div aria-hidden className="flex flex-col gap-8">
        <Skeleton className="aspect-video w-full rounded-lg" />
        <div className={COLUMNS}>
          <div className="flex flex-col gap-6">
            <Skeleton className="h-10 w-3/5" />
            <div className="flex max-w-[60ch] flex-col gap-3">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-4/5" />
            </div>
          </div>
          <Skeleton className="h-96 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
