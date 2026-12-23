# Checklist

Top first. One PR each.

- [x] Project skeleton, guardrails and CI
- [x] Sign in with Google, with the database set up
- [ ] Check off foods, saved to the account, and get meal options from Claude, with the rate limits, spending cap and cost log
  - Add `src/server/claude.ts` to `eslint.config.test.ts`: it can import the SDK but not the database. ESLint can't lint a file that doesn't exist yet.
- [ ] Save meal options and reuse them, with "Tired of these? See more options"
- [ ] Pick a meal and get its recipe, saved for next time
- [ ] Sample-pantry evals: meals don't need main ingredients the person doesn't have
- [ ] Deploy
  - Add a bot check such as Cloudflare Turnstile only if people get around the per-account limits.
- [ ] Demo video for the README and the portfolio site
- [ ] Suggest a substitute for a missing ingredient
- [ ] Save favorites

Not decided: the name.
