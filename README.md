# homework-4-claude

Vesper, a video game catalog with data from [RAWG](https://rawg.io). The project
name is temporary.

The home page shows the Picks: the eight most popular games released in the last
12 months. The Catalog at `/games` shows games with their cover, genre, year and rating, 21
on a page, the most popular first. A visitor can search it by name and filter
it by one genre. The search, the genre and the page number are in the address,
such as `/games?search=portal&genre=puzzle&page=2`.
Each game has its own page, such as `/games/portal-2`, with its
description and facts. Only the server sends requests to RAWG, so the API key
never reaches the browser. The server caches the data and refreshes it after 24
hours, and the genres after 7 days. The site has a light and a dark theme.

## Stack

- Next.js (App Router, Cache Components) and React
- TypeScript in strict mode
- Tailwind CSS and shadcn/ui on Base UI
- ESLint and Prettier
- Vitest and React Testing Library

## Requirements

- Node.js 22.22.2+, 24.15+ or 26+
- npm

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. If you do not have a `.env` file yet, create one from `.env.example`:

   ```bash
   cp .env.example .env
   ```

3. Start the development server and open <http://localhost:3000>:

   ```bash
   npm run dev
   ```

## Environment variables

| Variable       | Description                     |
| -------------- | ------------------------------- |
| `RAWG_API_KEY` | RAWG API key. Server-side only. |

## Deployment

The app runs on [Vercel](https://vercel.com). You need a Vercel account with
access to the GitHub repository, and a [RAWG API key](https://rawg.io/apidocs).

1. Push the code to the `main` branch on GitHub.
2. Open <https://vercel.com/new> and import the repository.
3. Keep the detected **Next.js** preset and the default build settings.
4. Open **Environment Variables** and add `RAWG_API_KEY` with your key as the
   value.
5. Select the **Production** and **Preview** environments for the variable.
6. Select **Deploy** and wait until the build is ready.
7. Open `/games` at the production address. It must show games with covers.

After that, Vercel deploys every push to `main` to production and every push to
another branch to a preview. Previews use the same RAWG request limit.

If you add or change the key later, redeploy the project: existing deployments
keep the old value.

If a page shows "We couldn't load the games", look for `RAWG request failed`
in the runtime logs of the project. The message names the cause and never
contains the key.

Never put the key in the repository, an issue or a chat.

## Scripts

| Script                 | Description                             |
| ---------------------- | --------------------------------------- |
| `npm run dev`          | Start the development server            |
| `npm run build`        | Build for production                    |
| `npm run start`        | Serve the production build              |
| `npm run lint`         | Run ESLint                              |
| `npm run format`       | Format files with Prettier              |
| `npm run format:check` | Check formatting without changing files |
| `npm run typecheck`    | Generate route types and run TypeScript |
| `npm run test`         | Run the tests once                      |
| `npm run test:watch`   | Run the tests in watch mode             |

## Structure

```text
DESIGN.md        # Design rules and tokens of the Vesper theme
src/
├── app/         # Routes, layouts and global styles
├── components/  # Shared components
├── lib/         # Shared utilities and access to RAWG
└── test/        # Test helpers
```

The `/styleguide` route shows the design system in the running app.

The shadcn CLI puts UI components in `src/components/ui`. Add one with
`npx shadcn@latest add <component>`. Tests live next to the code they cover, as
`*.test.tsx`.
