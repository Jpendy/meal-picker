# Meal Picker (placeholder name)

For tired people who don't want to think about dinner. Check off the food in the house, get a few meal ideas, pick one, and get the recipe.

Choices and their reasons are in `docs/decisions.md`. What to build next is in `docs/checklist.md`.

## Rules with a check

| Rule                                                                    | Check                                                     |
| ----------------------------------------------------------------------- | --------------------------------------------------------- |
| Only `src/server/claude.ts` imports the Anthropic SDK                   | ESLint, tested in `eslint.config.test.ts`                 |
| Only `src/server/db/` imports Drizzle, `pg` or Neon's driver            | ESLint, tested in `eslint.config.test.ts`                 |
| No type assertions or `any`, and no lint rule disabled without a reason | ESLint                                                    |
| Format, lint, types, tests and build pass                               | `pnpm check`, run by CI. Claude hooks run the first three |

## Rules without a check

Review covers these.

- `src/server/claude.ts` logs each call at its highest cost, then applies the rate limit and spending cap before sending it, and corrects the cost after.
- Claude's answers are parsed with Zod before anything uses them.
- Unique constraints in the database stop duplicates, not application code.
- Route files stay thin. The logic lives in plain TypeScript under `src/server/`.
- Tests never call the real Claude API. The sample-pantry evals do, and run only when the prompt or model changes.
- No secrets, real names or private details in code, tests, commits or PRs.

## How we work

- One feature per PR. Run the `pr-review` skill before opening it. Only the owner merges.
- Ask the owner before installing, committing, pushing, deploying or loosening a check.
- Build it when it's needed, not before. Validate at the edges and trust internal callers.
