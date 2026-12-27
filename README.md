# homework-4-claude

Vesper, a video game catalog with data from RAWG. The project name is temporary.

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
