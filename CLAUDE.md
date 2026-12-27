## Frontend code

When you write or change frontend code, use the `modern-web-guidance`, `vercel-react-best-practices` and `vercel-composition-patterns` skills.

## Design system

Before you build or change UI, read `DESIGN.md`. Use its tokens and components, and keep `DESIGN.md`, `src/app/globals.css` and the `/styleguide` page in step.

## Tickets

- Mark a ticket as done (close the issue) only after I explicitly say that the review has passed.
- Put the ticket number in every commit for that ticket, in the format `(#N)`.
- Do not write `Closes #N`, `Fixes #N` or any other GitHub closing keyword in commits or PRs: GitHub would close the issue automatically, before my review.

## Feature workflow

When you finish a feature, do these steps in order. This is my standing request to commit, so do not ask again before steps 1 and 3.

1. When the checks pass, commit the feature on its own branch, not on `main`.
2. Run review agents on that commit with the `mattpocock-skills:code-review` skill.
3. If the review leads to fixes, run the checks again and put the fixes in a second commit. Do not amend the first one.
4. Report the result and wait for my review.
5. After I say that my review has passed, offer to open a PR. Do not push or open a PR before I agree.

## Agent skills

### Issue tracker

Issues are tracked in this repo's GitHub Issues via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
