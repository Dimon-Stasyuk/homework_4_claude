# Production build report

Everything below was measured on 2026-12-27, 16:30–16:32 (UTC+2), on the
production build (`npm run build`, then `next start` on port 3100) of commit
`33131bf397a83de48a37658c8a592fea1942e0fc`.

## Summary

| Page    | Accessibility | Best practices | SEO | Agentic browsing | Console messages | Requests to RAWG |
| ------- | ------------: | -------------: | --: | ---------------: | ---------------: | ---------------: |
| Home    |           100 |            100 | 100 |              100 |                0 |                0 |
| Catalog |           100 |            100 | 100 |              100 |                0 |                0 |
| Details |           100 |            100 |  92 |              100 |                0 |                0 |

The desktop and mobile scores are the same on every page.

## How it was measured

- Tool: Chrome DevTools MCP with Chrome 159 and Lighthouse 13.8.0, in navigation
  mode, one desktop run and one mobile run for each page.
- The Lighthouse audit in Chrome DevTools MCP has no Performance category, so
  this report has no Performance score.
- Console and network: each page was opened by its address in a 500 × 844 window
  and scrolled until every cover had loaded. The lists cover that one page load.
- Only the light theme was measured.
- The build ran on a local machine. The public site was not measured.

## Home

- Address: <http://localhost:3100/>
- Date: 2026-12-27
- Commit: `33131bf`

| Lighthouse category | Desktop | Mobile |
| ------------------- | ------: | -----: |
| Accessibility       |     100 |    100 |
| Best practices      |     100 |    100 |
| SEO                 |     100 |    100 |
| Agentic browsing    |     100 |    100 |

- Failed audits: none.
- Console errors: none. Console warnings: none.
- Hosts the browser contacted: `localhost:3100` only (30 requests, all with
  status 200).
- RAWG among them: no.

## Catalog

- Address: <http://localhost:3100/games>
- Date: 2026-12-27
- Commit: `33131bf`

| Lighthouse category | Desktop | Mobile |
| ------------------- | ------: | -----: |
| Accessibility       |     100 |    100 |
| Best practices      |     100 |    100 |
| SEO                 |     100 |    100 |
| Agentic browsing    |     100 |    100 |

- Failed audits: none.
- Console errors: none. Console warnings: none.
- Hosts the browser contacted: `localhost:3100` only (41 requests, all with
  status 200).
- RAWG among them: no.

## Details

- Address: <http://localhost:3100/games/portal-2>
- Date: 2026-12-27
- Commit: `33131bf`

| Lighthouse category | Desktop | Mobile |
| ------------------- | ------: | -----: |
| Accessibility       |     100 |    100 |
| Best practices      |     100 |    100 |
| SEO                 |      92 |     92 |
| Agentic browsing    |     100 |    100 |

- Failed audits: `meta-description` (SEO), "Document does not have a meta
  description". The page does have the tag, but Next.js streams the metadata of
  this page, so in the browser the tag is in `<body>` and not in `<head>`. For a
  request with the Bingbot user agent, the server puts the tag in `<head>`.
- Console errors: none. Console warnings: none.
- Hosts the browser contacted: `localhost:3100` only (21 requests, all with
  status 200).
- RAWG among them: no.

## Covers

The covers come from `media.rawg.io`, but the browser asks the app for them at
`/_next/image`, and the server downloads them. The RAWG address is only a
parameter in those requests, so the browser does not contact RAWG.
