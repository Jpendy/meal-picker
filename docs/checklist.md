# Checklist

Top first. One PR each.

- [x] Project skeleton, guardrails and CI
- [ ] Sign in with Google, with the database set up
  - Test that other files in `src/server/` can't import the Anthropic SDK or the database. Today's tests only cover pages, so a widened exception in `eslint.config.mjs` would go unnoticed.
- [ ] Check off foods, saved to the account, and get meal options from Claude, with the rate limits, spending cap and cost log
- [ ] Save meal options and reuse them, with "Tired of these? See more options"
- [ ] Pick a meal and get its recipe, saved for next time
- [ ] Sample-pantry evals: meals don't need main ingredients the person doesn't have
- [ ] Deploy
  - Add a bot check such as Cloudflare Turnstile only if people get around the per-account limits.
- [ ] Demo video for the README and the portfolio site
- [ ] Suggest a substitute for a missing ingredient
- [ ] Save favorites

Not decided: the name.
