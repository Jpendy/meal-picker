# Decisions

Short on purpose: what we chose and why. When one changes, edit it and say what changed.

- **One Next.js app, no separate backend.** There are only a handful of operations, and one app means one deploy and shared types. A second client, such as a native app, would change this.
- **Postgres with Drizzle.** Matching meals to a pantry is a real SQL query, and Drizzle stays close to SQL.
- **No Redis.** Meals and recipes are kept for good, searched by ingredient and linked to favorites, so they belong in Postgres. The slow step is the AI call, not the lookup.
- **Cache both ingredient combinations and recipes.** Mostly for speed, since the AI calls are cheap.
- **Write a recipe only when someone picks the meal.** Then save it for next time.
- **"Tired of these? See more options."** People ask for more meals when they want them. We don't track what they've cooked.
- **Claude Haiku 5.5 with structured outputs.** It's the fastest and cheapest model. If the recipes aren't good enough, try Sonnet 5.6 for recipes only.
- **Accounts only for favorites.** Everything else works signed out. Sign-in is Google through Better Auth, with no other plugins, because most of its past security problems were in features we don't use.
- **Vercel and Neon free plans.** There is no background worker, so nothing here needs an always-on server.
- **Lean process.** One reviewer, a checklist and this file, in place of tickets and full decision records.
