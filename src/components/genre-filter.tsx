"use client";

import { useRouter } from "next/navigation";
import {
  startTransition,
  use,
  useEffect,
  useOptimistic,
  useState,
} from "react";
import { CatalogNavigationContext } from "@/components/catalog-navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { catalogHref, type CatalogQuery } from "@/lib/catalog-query";
import type { Genre, GenresResult } from "@/lib/rawg";

// A toggle needs a value that is not empty. The address is trimmed, so a genre
// in it can never be equal to this one.
const ALL_GENRES = " ";

/**
 * Loads the genres for the filter, or shows a message when they fail.
 *
 * Every navigation passes a new promise. Waiting for it would also hold back
 * the games, so the genres on the page stay until the new ones are ready.
 */
export function GenreFilterLoader({
  genres,
  query,
}: {
  genres: Promise<GenresResult>;
  query: CatalogQuery;
}) {
  const [shown, setShown] = useState(genres);
  const result = use(shown);

  useEffect(() => {
    let isCurrent = true;
    void genres.then(({ ok }) => {
      if (isCurrent && ok) {
        startTransition(() => setShown(genres));
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [genres]);

  return result.ok ? (
    <GenreFilter genres={result.genres} query={query} />
  ) : (
    <GenresFailed />
  );
}

/** The genre filter of the Catalog. A genre applies on click. */
export function GenreFilter({
  genres,
  query,
}: {
  genres: Genre[];
  query: CatalogQuery;
}) {
  const router = useRouter();
  const { setGenreChange } = use(CatalogNavigationContext);
  // Marks the new genre at once, while its games still load.
  const [selected, setSelected] = useOptimistic(query.genre);

  // The list is empty after a click on the selected toggle.
  function select([value = ALL_GENRES]: string[]) {
    const genre = value === ALL_GENRES ? "" : value;
    if (genre === selected) {
      return;
    }
    const href = catalogHref({ ...query, genre, page: 1 });
    setGenreChange({ from: catalogHref(query), to: href });
    startTransition(() => {
      setSelected(genre);
      router.push(href);
    });
  }

  return (
    <ToggleGroup
      aria-label="Filter by genre"
      size="lg"
      className="flex-wrap"
      value={[selected || ALL_GENRES]}
      onValueChange={select}
    >
      <ToggleGroupItem value={ALL_GENRES}>All genres</ToggleGroupItem>
      {genres.map(({ slug, name }) => (
        <ToggleGroupItem key={slug} value={slug}>
          {name}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/**
 * The widths in pixels of "All genres" and the 19 genres of RAWG. With them the
 * skeleton wraps like the filter, so the games below do not jump.
 */
const SKELETON_WIDTHS = [
  103, 80, 67, 108, 64, 95, 90, 80, 108, 78, 84, 108, 186, 81, 80, 91, 79, 129,
  67, 117,
];

export function GenreFilterSkeleton() {
  return (
    <div aria-hidden className="flex flex-wrap gap-2">
      {SKELETON_WIDTHS.map((width, index) => (
        <Skeleton key={index} className="h-11 rounded-lg" style={{ width }} />
      ))}
    </div>
  );
}

/** Takes the place of the filter when the genres fail to load. */
export function GenresFailed() {
  return (
    <p className="text-muted-foreground">
      We couldn&apos;t load the genres. The search still works.
    </p>
  );
}
