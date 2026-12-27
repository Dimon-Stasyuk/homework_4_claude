import { type GameSummary, PICKS_COUNT } from "@/lib/rawg";
import { GameCard, GameCardSkeleton } from "./game-card";

// The strip runs into the page gutters, and a cut card shows that it scrolls.
// The vertical padding keeps the focus ring of a card from being clipped.
// Without `relative`, the `sr-only` text of the cards would widen the page.
const STRIP =
  "relative -mx-5 flex snap-x gap-4 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 py-2 md:-mx-12 md:scroll-px-12 md:gap-6 md:px-12";
const CELL = "w-60 shrink-0 snap-start md:w-64";

const COVER_SIZES = "(min-width: 48rem) 256px, 240px";

/** The Picks in one row that scrolls sideways. Put it under an `h2`. */
export function PicksStrip({ games }: { games: GameSummary[] }) {
  return (
    <ul className={STRIP}>
      {games.map((game) => (
        <li key={game.slug} className={CELL}>
          <GameCard game={game} heading="h3" sizes={COVER_SIZES} />
        </li>
      ))}
    </ul>
  );
}

export function PicksStripSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading games</span>
      <div aria-hidden className={STRIP}>
        {Array.from({ length: PICKS_COUNT }, (_, index) => (
          <div key={index} className={CELL}>
            <GameCardSkeleton />
          </div>
        ))}
      </div>
    </div>
  );
}
