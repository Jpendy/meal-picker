# Checklist

Top first. One PR each.

- [x] Project skeleton, guardrails and CI
- [ ] Check off foods and get meal options from Claude, with the rate limit, spending cap and cost log
  - Test that other files in `src/server/` can't import the Anthropic SDK or the database. Today's tests only cover pages, so a widened exception in `eslint.config.mjs` would go unnoticed.
- [ ] Save meal options and reuse them, with "Tired of these? See more options"
- [ ] Pick a meal and get its recipe, saved for next time
- [ ] Sample-pantry evals: meals don't need main ingredients the person doesn't have
- [ ] Deploy
- [ ] Suggest a substitute for a missing ingredient
- [ ] Sign in and save favorites

Not decided: the name.
