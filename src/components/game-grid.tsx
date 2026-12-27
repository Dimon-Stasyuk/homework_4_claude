import { CATALOG_PAGE_SIZE, type GameSummary } from "@/lib/rawg";
import { GameCard, GameCardSkeleton } from "./game-card";

// The first game takes four cells from `md` up, so 21 games fill 3 or 4 columns.
// On phones it takes one full row, and the other 20 fill 2 columns.
const GRID =
  "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4";
const CELL = "first:col-span-2 md:first:row-span-2";

const FIRST_COVER_SIZES =
  "(min-width: 80rem) 580px, (min-width: 64rem) 48vw, (min-width: 48rem) 62vw, 100vw";
const COVER_SIZES =
  "(min-width: 80rem) 280px, (min-width: 64rem) 23vw, (min-width: 48rem) 30vw, 46vw";

export function GameGrid({ games }: { games: GameSummary[] }) {
  return (
    <ul className={GRID}>
      {games.map((game, index) => (
        <li key={game.slug} className={`${CELL} md:first:[&_h2]:text-title`}>
          {index === 0 ? (
            <GameCard
              game={game}
              heading="h2"
              sizes={FIRST_COVER_SIZES}
              loading="eager"
              fetchPriority="high"
            />
          ) : (
            <GameCard game={game} heading="h2" sizes={COVER_SIZES} />
          )}
        </li>
      ))}
    </ul>
  );
}

export function GameGridSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading games</span>
      <div aria-hidden className={GRID}>
        {Array.from({ length: CATALOG_PAGE_SIZE }, (_, index) => (
          <div key={index} className={CELL}>
            <GameCardSkeleton />
          </div>
        ))}
      </div>
    </div>
  );
}
