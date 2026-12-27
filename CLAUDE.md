## Frontend code

When you write or change frontend code, use the `modern-web-guidance`, `vercel-react-best-practices` and `vercel-composition-patterns` skills.

## Design system

Before you build or change UI, read `DESIGN.md`. Use its tokens and components, and keep `DESIGN.md`, `src/app/globals.css` and the `/styleguide` page in step.

## Tickets

- Mark a ticket as done (close the issue) only after I explicitly say that the review has passed.
- Put the ticket number in every commit for that ticket, in the format `(#N)`.
- Do not write `Closes #N`, `Fixes #N` or any other GitHub closing keyword in commits or PRs: GitHub would close the issue automatically, before my review.

## Agent skills

### Issue tracker

Issues are tracked in this repo's GitHub Issues via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
