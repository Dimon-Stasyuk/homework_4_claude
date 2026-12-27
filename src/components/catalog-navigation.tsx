"use client";

import { createContext, type ReactNode, useMemo, useState } from "react";

/** A new genre, as the addresses before and after it. */
type GenreChange = { from: string; to: string };

/**
 * Tells the search field that the genre filter caused a navigation. The address
 * alone does not show it: Back can lead to the same one.
 */
export const CatalogNavigationContext = createContext<{
  genreChange: GenreChange | null;
  setGenreChange: (change: GenreChange) => void;
}>({ genreChange: null, setGenreChange: () => {} });

/** Connects the search field and the genre filter inside it. */
export function CatalogNavigation({ children }: { children: ReactNode }) {
  const [genreChange, setGenreChange] = useState<GenreChange | null>(null);
  const value = useMemo(() => ({ genreChange, setGenreChange }), [genreChange]);

  return (
    <CatalogNavigationContext value={value}>
      {children}
    </CatalogNavigationContext>
  );
}
