# Decisions

Short on purpose: what we chose and why. When one changes, edit it and say what changed.

- **One Next.js app, no separate backend.** There are only a handful of operations, and one app means one deploy and shared types. A second client, such as a native app, would change this.
- **Postgres with Drizzle.** Matching meals to a pantry is a real SQL query, and Drizzle stays close to SQL.
- **No Redis.** Meals and recipes are kept for good, searched by ingredient and linked to favorites, so they belong in Postgres. The slow step is the AI call, not the lookup.
- **Cache both ingredient combinations and recipes.** Mostly for speed, since the AI calls are cheap.
- **Each meal idea has a name, one line, its main ingredients and rough minutes.** The ingredients let saved meals be searched before any recipe exists. Staples like salt and oil are assumed.
- **Write a recipe only when someone picks the meal.** Then save it for next time.
- **"Tired of these? See more options."** People ask for more meals when they want them. We don't track what they've cooked.
- **Claude Haiku 5.5 with structured outputs.** It's the fastest and cheapest model. If the recipes aren't good enough, try Sonnet 5.6 for recipes only.
- **Sign in to use the app.** Changed from "accounts only for favorites." Limits per Google account are much harder to get around than limits per IP, the pantry is saved to the account on any device, and every feature has one code path. Sign-in is Google through Better Auth, with no other plugins, because most of its past security problems were in features we don't use. A sign-in lasts 90 days and isn't renewed, because the page checks the session in a server component, which can't set the renewed cookie.
- **A demo video,** in the README and on the portfolio site, for anyone who doesn't want to sign in just to see how the app looks and works.
- **Limits on Claude calls, kept in Postgres.** `src/server/claude.ts` logs each call before sending it, at the most it could cost, and corrects the tokens and cost when Claude answers. After logging and before sending, it checks 5 calls a minute and 30 a day per user, and $0.50 a day and $5 a month for everyone. A count kept in memory would reset on restart, and each Vercel instance would keep its own. Changed from logging after the answer, because calls sent at the same moment didn't count each other and any number could get through. Now a burst over a limit can all be refused, which is fine. The pantry is capped at 100 foods of 40 characters each, and the answer's length is capped too, so no single call is expensive. The Anthropic account's own monthly spend limit is the backstop.
- **PGlite in dev and tests.** Real Postgres running inside Node, so there's no Docker and no Neon account until deploy.
- **Vercel and Neon free plans.** There is no background worker, so nothing here needs an always-on server.
- **Lean process.** One reviewer, a checklist and this file, in place of tickets and full decision records.
