import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CatalogPages } from "@/components/catalog-pages";
import { CatalogSearch } from "@/components/catalog-search";
import { GameCard, GameCardSkeleton } from "@/components/game-card";
import { FactPanel } from "@/components/game-details";
import { GameNotFound } from "@/components/game-not-found";
import { GenreFilter, GenresFailed } from "@/components/genre-filter";
import { NoGamesFound } from "@/components/no-games-found";
import { PicksStrip } from "@/components/picks-strip";
import { RequestFailed } from "@/components/request-failed";
import { Welcome } from "@/components/welcome";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import { SampleCover } from "./sample-cover";
import {
  contrast,
  LINE_PAIRS,
  readTokens,
  TEXT_PAIRS,
  type Theme,
} from "./tokens";

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false },
};

const TYPE_SCALE = [
  ["text-display", "Pick a game by the place it takes you", true],
  ["text-title", "The Moth Cartographer", true],
  ["text-heading", "More like this", true],
  ["text-body", "Keep the last lighthouse burning.", false],
  ["text-sm", "Adventure, 2024", false],
] as const;

const SPACING = [4, 8, 16, 24, 48];

const BUTTON_VARIANTS = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
] as const;

const BUTTON_STATES = ["default", "hover", "focus", "active", "disabled"];

const TOGGLE_STATES = ["default", "hover", "focus", "selected", "disabled"];

const GENRES = [
  { slug: "adventure", name: "Adventure" },
  { slug: "puzzle", name: "Puzzle" },
  { slug: "racing", name: "Racing" },
  { slug: "strategy", name: "Strategy" },
];

const SAMPLE_QUERY = { search: "portal", genre: "puzzle", page: 2 };

/** Without a cover, so that the card shows the placeholder. */
const SAMPLE_GAME = {
  slug: "portal-2",
  name: "Portal 2",
  cover: null,
  genre: "Shooter",
  year: "2011",
  rating: 4.6,
};

const SAMPLE_PICKS = Array.from({ length: 8 }, (_, index) => ({
  ...SAMPLE_GAME,
  slug: `sample-${index + 1}`,
}));

const SAMPLE_FACTS = {
  genres: ["Shooter", "Puzzle"],
  platforms: ["PC", "Xbox 360"],
  released: "2011-04-18",
  rating: 4.6,
  metacritic: 95,
  developers: ["Valve Software"],
  publishers: ["Electronic Arts", "Valve"],
  ageRating: "Everyone 10+",
  website: "http://www.thinkwithportals.com/",
};

const RULES = [
  [
    "Put the title under the cover.",
    "Set text on bare art. Its contrast depends on the picture.",
  ],
  [
    "Keep one default button per view.",
    "Use the accent color for buttons. It competes with the covers.",
  ],
  [
    "Mark the selected filter with the primary color.",
    "Rely on a slight change of gray.",
  ],
];

export default function StyleguidePage() {
  const tokens = readTokens();

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-16 px-5 pt-6 pb-24 md:px-12">
      <div className="flex flex-col gap-4">
        <h1 className="text-display">Vesper styleguide</h1>
        <p className="max-w-[60ch] text-body">
          The cover art lights the screen, and the interface stays almost
          colorless. The rules are in DESIGN.md. Use the button at the top of
          the page to switch the theme.
        </p>
      </div>

      <Section title="Color">
        <p className="max-w-[60ch] text-body">
          Text needs a contrast of at least 4.5:1. Control outlines and focus
          need at least 3:1.
        </p>
        <div className="grid gap-6 lg:grid-cols-2">
          <ThemeColors theme="light" colors={tokens.light} />
          <ThemeColors theme="dark" colors={tokens.dark} />
        </div>
      </Section>

      <Section title="Typography">
        <dl className="flex flex-col gap-6">
          {TYPE_SCALE.map(([name, sample, isHeading]) => (
            <div key={name} className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">
                {name}, {isHeading ? "Tenor Sans" : "Figtree"}
              </dt>
              <dd className={isHeading ? `font-heading ${name}` : name}>
                {sample}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Spacing and corners">
        <div className="grid gap-8 md:grid-cols-2">
          <dl className="flex flex-col gap-2">
            {SPACING.map((size) => (
              <div key={size} className="flex items-center gap-4">
                <dt className="w-12 text-sm">{size}px</dt>
                <dd className="h-4 bg-primary" style={{ width: size }} />
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-6">
            <Corner className="rounded-md" label="md, menu items" />
            <Corner className="rounded-lg" label="lg, controls and covers" />
            <Corner className="rounded-xl" label="xl, dialogs" />
          </div>
        </div>
      </Section>

      <Section title="Buttons and links">
        <div
          className="overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Button variants and states"
        >
          <table className="border-separate border-spacing-x-4 border-spacing-y-3 text-left">
            <thead>
              <tr className="text-sm text-muted-foreground">
                <th scope="col" className="font-medium">
                  Variant
                </th>
                {BUTTON_STATES.map((state) => (
                  <th key={state} scope="col" className="font-medium">
                    {state}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BUTTON_VARIANTS.map((variant) => (
                <tr key={variant}>
                  <th
                    scope="row"
                    className="text-sm font-medium text-muted-foreground"
                  >
                    {variant}
                  </th>
                  {BUTTON_STATES.map((state) => (
                    <td key={state}>
                      <Button
                        size="lg"
                        variant={variant}
                        data-preview={state}
                        disabled={state === "disabled"}
                      >
                        See details
                      </Button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="flex flex-wrap gap-6">
          <a href="#content" className="underline-offset-4 hover:underline">
            Link in the header
          </a>
          <a
            href="#content"
            className="underline underline-offset-4 hover:decoration-2"
          >
            Link in a text
          </a>
        </p>
      </Section>

      <Section title="Search, filter and pages">
        <CatalogSearch query={SAMPLE_QUERY} />
        <FieldGroup className="max-w-md">
          <Field data-invalid>
            <FieldLabel htmlFor="styleguide-year">Released after</FieldLabel>
            <Input
              id="styleguide-year"
              defaultValue="20235"
              inputMode="numeric"
              aria-invalid
              aria-describedby="styleguide-year-error"
            />
            <FieldError id="styleguide-year-error">
              Enter a four-digit year, for example 2023.
            </FieldError>
          </Field>
          <Field data-disabled>
            <FieldLabel htmlFor="styleguide-disabled">Platform</FieldLabel>
            <Input
              id="styleguide-disabled"
              defaultValue="PC"
              disabled
              aria-describedby="styleguide-disabled-hint"
            />
            <FieldDescription id="styleguide-disabled-hint">
              Choose a genre first.
            </FieldDescription>
          </Field>
        </FieldGroup>
        <GenreFilter genres={GENRES} query={SAMPLE_QUERY} />
        <div
          role="group"
          aria-label="Filter states"
          className="flex flex-wrap gap-2"
        >
          {TOGGLE_STATES.map((state) => (
            <Toggle
              key={state}
              size="lg"
              data-preview={state}
              defaultPressed={state === "selected"}
              disabled={state === "disabled"}
            >
              {state}
            </Toggle>
          ))}
        </div>
        <GenresFailed />
        <CatalogPages query={SAMPLE_QUERY} hasNextPage />
      </Section>

      <Section title="Game and badges">
        <div className="grid gap-8 md:grid-cols-2">
          <SampleCover />
          <div className="flex flex-col gap-6">
            <div className="max-w-xs">
              <GameCard game={SAMPLE_GAME} heading="h3" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">Adventure</Badge>
              <Badge variant="outline">PlayStation 5</Badge>
              <Badge>New</Badge>
            </div>
            <FactPanel game={SAMPLE_FACTS} />
          </div>
        </div>
      </Section>

      <Section title="Welcome block and Picks">
        <Welcome>
          <h3>Find your next game</h3>
        </Welcome>
        <PicksStrip games={SAMPLE_PICKS} />
      </Section>

      <Section title="Loading, errors and empty results">
        <div className="grid items-start gap-8 md:grid-cols-3">
          <div aria-hidden>
            <GameCardSkeleton />
          </div>
          <div className="flex flex-col gap-8">
            <RequestFailed />
            <RequestFailed>
              <h3 className="text-heading font-normal">
                We couldn&apos;t load this game
              </h3>
            </RequestFailed>
          </div>
          <NoGamesFound>
            <h3>No games found</h3>
          </NoGamesFound>
          <GameNotFound>
            <h3>Game not found</h3>
          </GameNotFound>
        </div>
      </Section>

      <Section title="Do and don't">
        <ul className="grid gap-6 md:grid-cols-3">
          {RULES.map(([good, bad]) => (
            <li
              key={good}
              className="flex flex-col gap-3 rounded-lg bg-card p-5"
            >
              <p>
                <strong className="block font-semibold">Do</strong>
                {good}
              </p>
              <p>
                <strong className="block font-semibold text-destructive">
                  Don&apos;t
                </strong>
                {bad}
              </p>
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-title">{title}</h2>
      {children}
    </section>
  );
}

function ThemeColors({
  theme,
  colors,
}: {
  theme: Theme;
  colors: Record<string, string>;
}) {
  return (
    // The theme class re-scopes the tokens, so both themes show side by side.
    <div
      className={`${theme} flex flex-col gap-4 rounded-lg border bg-background p-5 text-foreground`}
    >
      <h3 className="text-heading">
        {theme === "light" ? "Light theme" : "Dark theme"}
      </h3>
      <ul className="grid gap-2 sm:grid-cols-2">
        {TEXT_PAIRS.map(([surface, text]) => (
          <li
            key={`${surface} ${text}`}
            className="rounded-lg border p-3 text-sm"
            style={{
              background: `var(--${surface})`,
              color: `var(--${text})`,
            }}
          >
            <strong className="block text-lg font-semibold">
              {ratio(colors[surface], colors[text])}
            </strong>
            {text} on {surface}
          </li>
        ))}
        {LINE_PAIRS.map(([surface, line]) => (
          <li
            key={`${surface} ${line}`}
            className="rounded-lg border-3 p-3 text-sm"
            style={{
              background: `var(--${surface})`,
              borderColor: `var(--${line})`,
            }}
          >
            <strong className="block text-lg font-semibold">
              {ratio(colors[surface], colors[line])}
            </strong>
            {line} on {surface}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Corner({ className, label }: { className: string; label: string }) {
  return (
    <div className="flex flex-col gap-2 text-sm">
      <div className={`size-20 bg-primary ${className}`} />
      {label}
    </div>
  );
}

/** Rounds down, so that a failing pair never reads as a pass. */
function ratio(a: string, b: string) {
  return `${(Math.floor(contrast(a, b) * 10) / 10).toFixed(1)}:1`;
}
