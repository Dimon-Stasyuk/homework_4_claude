import {
  CircleAlertIcon,
  SearchIcon,
  SearchXIcon,
  StarIcon,
} from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SampleCover } from "./sample-cover";
import {
  contrast,
  LINE_PAIRS,
  readTokens,
  TEXT_PAIRS,
  type Theme,
} from "./tokens";

export const metadata: Metadata = {
  title: "Vesper styleguide",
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

const GENRES = ["All genres", "Adventure", "Puzzle", "Racing", "Strategy"];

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

      <Section title="Buttons">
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
      </Section>

      <Section title="Search and filter">
        <FieldGroup className="max-w-md">
          <Field>
            <FieldLabel htmlFor="styleguide-search">Search games</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                id="styleguide-search"
                type="search"
                placeholder="Try harbor or rally"
              />
            </InputGroup>
          </Field>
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
        <ToggleGroup
          aria-label="Filter by genre"
          size="lg"
          defaultValue={["Puzzle"]}
          className="flex-wrap"
        >
          {GENRES.map((genre) => (
            <ToggleGroupItem key={genre} value={genre}>
              {genre}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Section>

      <Section title="Game and badges">
        <div className="grid gap-8 md:grid-cols-2">
          <article className="flex flex-col gap-2.5">
            <SampleCover />
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-heading">Saltglass Harbor</h3>
                <p className="text-muted-foreground">Adventure, 2024</p>
              </div>
              <p className="flex items-center gap-1.5 font-semibold">
                <StarIcon
                  aria-hidden
                  className="size-4 fill-accent text-accent"
                />
                <span className="sr-only">Rated</span> 4.6
              </p>
            </div>
          </article>
          <div className="flex flex-wrap content-start gap-2">
            <Badge variant="secondary">Adventure</Badge>
            <Badge variant="outline">PlayStation 5</Badge>
            <Badge>New</Badge>
          </div>
        </div>
      </Section>

      <Section title="Loading, errors and empty results">
        <div className="grid items-start gap-8 md:grid-cols-3">
          <div className="flex flex-col gap-2.5" aria-hidden>
            <Skeleton className="aspect-video w-full" />
            <Skeleton className="h-6 w-3/5" />
            <Skeleton className="h-4 w-2/5" />
          </div>
          <Alert variant="destructive" role="note">
            <CircleAlertIcon />
            <AlertTitle>The catalog did not load</AlertTitle>
            <AlertDescription>
              The game service is not answering. Wait a minute, then try again.
            </AlertDescription>
          </Alert>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchXIcon />
              </EmptyMedia>
              <EmptyTitle>No games match</EmptyTitle>
              <EmptyDescription>
                Check the spelling, or clear the search and genre.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" size="lg">
                Clear search and genre
              </Button>
            </EmptyContent>
          </Empty>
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
