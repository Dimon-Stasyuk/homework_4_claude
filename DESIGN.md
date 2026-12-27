---
name: Vesper
description: Dark, atmospheric theme for a video game catalog, led by cover art.
colors:
  light:
    background: "#dfe8e4"
    foreground: "#10211f"
    card: "#eef4f1"
    card-foreground: "#10211f"
    popover: "#f6faf8"
    popover-foreground: "#10211f"
    primary: "#17403d"
    primary-foreground: "#f1f7f4"
    secondary: "#c7d6d0"
    secondary-foreground: "#10211f"
    muted: "#d2dfda"
    muted-foreground: "#3b5049"
    accent: "#7a3b22"
    accent-foreground: "#fff3ec"
    destructive: "#a1240f"
    border: "#b5c7c0"
    input: "#5a756e"
    ring: "#7a3b22"
  dark:
    background: "#0f1c1e"
    foreground: "#e8efea"
    card: "#172a2c"
    card-foreground: "#e8efea"
    popover: "#1d3335"
    popover-foreground: "#e8efea"
    primary: "#d5e8dc"
    primary-foreground: "#10201f"
    secondary: "#223a3c"
    secondary-foreground: "#e8efea"
    muted: "#1b3032"
    muted-foreground: "#a3b8b3"
    accent: "#e9b8a0"
    accent-foreground: "#2a1710"
    destructive: "#ff9c8a"
    border: "#2b4446"
    input: "#6b8a87"
    ring: "#f3c9b4"
typography:
  heading: Tenor Sans, 400 only
  text: Figtree
  scale:
    display: 44px to 76px, line height 1.04
    title: 32px to 40px, line height 1.1
    heading: 24px, line height 1.2
    body: 17px, line height 1.6
    small: 14px
radius: 0.25rem
spacing: 4px base unit
---

# Vesper design system

The cover art lights the screen. The interface itself is almost colorless, so
the color on a page comes from the game the visitor is looking at.

- `src/app/globals.css` is the source of truth for tokens. This file explains
  them, and `src/app/globals.test.ts` fails if the two differ.
- `/styleguide` shows the tokens and components in the running app.

## Color

Use the semantic classes (`bg-background`, `text-muted-foreground`). Never use
raw hex values or `dark:` color overrides in features.

| Token                      | Use                                                   |
| -------------------------- | ----------------------------------------------------- |
| `background`, `foreground` | Page and main text                                    |
| `card`                     | Fact panels, inputs, alerts                           |
| `popover`                  | Menus and dialogs                                     |
| `primary`                  | The main action and the selected filter               |
| `secondary`                | Unselected filters, badges, quiet actions             |
| `muted`                    | Quiet hover fills, skeletons, the fill behind a cover |
| `muted-foreground`         | Genre, year and other supporting text                 |
| `accent`                   | The rating star and small highlights, never a button  |
| `destructive`              | Errors                                                |
| `border`, `input`          | Dividers (`border`), control outlines (`input`)       |
| `ring`                     | Keyboard focus                                        |

On hover, a control stands out more, never less. An unselected filter mixes 10%
`foreground` into its `secondary` fill. `muted` there would fade into the page.

Text needs a contrast of at least 4.5:1. The outline of a control is `input` in
both themes: `border` is too faint and only divides. Control outlines and the
focus ring need at least 3:1. The tests check both themes.

Both themes are complete. The site follows the system theme until the visitor
uses the toggle. The `chart` and `sidebar` tokens still have shadcn defaults:
restyle them before first use.

## Typography

- `h1`, `h2` and `h3` get Tenor Sans automatically. It has one weight, so never
  make it bold: the browser would fake it.
- Figtree sets everything else. Use 400 for text, 500 and 600 for emphasis.
- Use `text-display` once per page at most, `text-title` for game titles on the
  details page and the first game of the catalog, `text-heading` for sections
  and `text-body` for descriptions and the names on game cards.
- Keep running text under 65 characters a line. Never go below 14px.

## Layout

- Work in steps of 4px. Page gutters are 20px on phones and 48px from `md` up.
- Covers are 16:9, cropped with `object-cover`.
- **Home:** a full-bleed cover with the welcome text over a fade to
  `background`, then the Picks in one row that scrolls sideways. The fade is at
  least 75% `background` behind the text: then `foreground` text keeps 4.5:1 over
  any picture. Don't put `muted-foreground` text there.
- **Catalog:** search and genre filter above a mosaic. The first game spans two
  columns and two rows. On phones the mosaic has two columns, and the first game
  spans both.
- **Details:** the cover, then text beside a fact panel. A heavily blurred copy
  of the same cover glows behind the page, at 30% opacity at most: then
  `foreground` text keeps 4.5:1 over any picture. Put `muted-foreground` text on
  the fact panel, never on the glow.

## Shape and depth

Corners are nearly square (`--radius: 0.25rem`). There are no shadows on cards:
depth comes from the art and from surface color.

## Components

| Need              | Use                                                                |
| ----------------- | ------------------------------------------------------------------ |
| Action            | `Button`, `size="lg"` for page actions                             |
| Game              | `GameCard`; `GameGrid` for the catalog mosaic                      |
| Welcome block     | `Welcome` with a `WelcomeCover` behind the text                    |
| Picks             | `PicksStrip`                                                       |
| Facts of a game   | `FactPanel`, which hides the facts that are missing                |
| Cover             | `Cover`, with a neutral placeholder when there is no image         |
| Search            | `CatalogSearch`, a `Field` with `InputGroup` and a "Search" button |
| Catalog pages     | `CatalogPages`, `outline` links to the pages that exist            |
| Genre filter      | `GenreFilter`, a `ToggleGroup`; `GenresFailed` when it cannot load |
| Platform or genre | `Badge`, `secondary` or `outline`                                  |
| Loading           | `Skeleton` in the shape of the content                             |
| Request failed    | `RequestFailed`, a `destructive` `Alert` with "Try again"          |
| Nothing found     | `NoGamesFound`, an `Empty` with "Clear search and filter"          |
| Unknown game      | `GameNotFound`, an `Empty` with "Browse the catalog"               |

`GameCard` takes its `heading` level from its place: `h3` under the heading of
the Picks, `h2` in the catalog. `RequestFailed` is about the games by default. On
a page without another heading, pass it a title as an `h1`.

A link shows an underline on hover. A link that is always underlined gets a
thicker one. "Skip to content" is the first link of every page and shows only
with the keyboard focus.

Page-level controls are 44px high. The `sm` and `xs` sizes are for dense places
only.

Focus is a solid 3px `ring` outline from `globals.css`. Components from the
shadcn CLI bring `outline-none` and a half-transparent ring: remove both after
you add one.

When no visible control has the focus after a navigation, `NavigationFocus` moves
it to the page content. The content is not a control, so it has no ring.

## Do and don't

- **Do** put the title under the cover. **Don't** set text on bare art: its
  contrast then depends on the picture.
- **Do** keep one `default` button per view. **Don't** use `accent` for buttons:
  it competes with the covers.
- **Do** mark the selected filter with `primary`. **Don't** rely on a slight
  change of gray.
- **Don't** add purple gradients, neon glows or decorative shadows.
- **Do** respect `prefers-reduced-motion`, and animate only in response to an
  action.

## Copy

The interface is in English. Use sentence case and plain verbs, and name a
button after what it does: "See details", "Browse the catalog".
