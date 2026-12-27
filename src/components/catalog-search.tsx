"use client";

import { SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { type SubmitEvent, use, useId, useState } from "react";
import { CatalogNavigationContext } from "@/components/catalog-navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  catalogHref,
  type CatalogQuery,
  SEARCH_MAX_LENGTH,
  toSearch,
} from "@/lib/catalog-query";

/** The search field of the Catalog. It runs on submit and follows the address. */
export function CatalogSearch({ query }: { query: CatalogQuery }) {
  const router = useRouter();
  const id = useId();
  const href = catalogHref(query);
  const [text, setText] = useState(query.search);
  const [shownHref, setShownHref] = useState(href);
  const { genreChange } = use(CatalogNavigationContext);
  const [seenGenreChange, setSeenGenreChange] = useState(genreChange);

  // The address changed, for example after Back. A `key` would also reset the
  // text, but the field would lose the focus after each search.
  if (href !== shownHref) {
    setShownHref(href);
    setSeenGenreChange(genreChange);
    // A new genre keeps the text that is not submitted yet. It does so once:
    // Back and Forward can repeat the same change of address.
    const isNewGenre =
      genreChange !== seenGenreChange &&
      genreChange?.from === shownHref &&
      genreChange.to === href;
    if (!isNewGenre) {
      setText(query.search);
    }
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = toSearch(text);
    setText(search);
    router.push(catalogHref({ ...query, search, page: 1 }));
  }

  return (
    // `action` makes the search work before the JavaScript loads.
    <form
      role="search"
      action="/games"
      onSubmit={submit}
      className="flex max-w-xl items-end gap-3"
    >
      {query.genre ? (
        <input type="hidden" name="genre" value={query.genre} />
      ) : null}
      <Field className="flex-1">
        <FieldLabel htmlFor={id}>Search games</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            id={id}
            type="search"
            name="search"
            enterKeyHint="search"
            autoComplete="off"
            maxLength={SEARCH_MAX_LENGTH}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </InputGroup>
      </Field>
      <Button type="submit" size="lg">
        Search
      </Button>
    </form>
  );
}
