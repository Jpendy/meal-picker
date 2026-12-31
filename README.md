# Meal Picker

For tired people who don't want to think about dinner. Check off the food in the house, get a few meal ideas, pick one, and get the recipe.

It is at an early stage. [The checklist](docs/checklist.md) says what is built and what comes next, and [the decisions](docs/decisions.md) say why it's built this way.

## Run it

Install [mise](https://mise.jdx.dev), which provides the pinned versions of Node and pnpm. [Activate it in your shell](https://mise.jdx.dev/getting-started.html), then:

```sh
mise install
pnpm install
pnpm dev      # http://localhost:3000
pnpm check    # every check CI runs
```

Signing in needs a Google OAuth client. Copy `.env.example` to `.env.local` and fill it in. Meal ideas need an Anthropic API key there too, as `ANTHROPIC_API_KEY`. The tests need neither.

The database is [PGlite](https://pglite.dev), Postgres running inside Node, kept in `.pglite/`. `pnpm dev` applies migrations first, and `pnpm db:generate` writes a new one after the schema changes.
