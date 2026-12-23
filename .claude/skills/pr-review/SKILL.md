---
name: pr-review
description: Reviews the branch with one fresh reviewer before its PR opens. Use before opening any PR in this repo, or when the owner asks for a review of the branch.
---

# PR review

Never commit, open a PR or merge from here, and don't edit files while the review runs.

1. Start one new `general-purpose` agent with exactly the prompt below. Never use `fork`, which carries over the writer's reasoning. Don't add a summary of the change, reasons or reassurance.
2. Check each finding against the code. Take the real ones to the owner with the simplest fix for each, and list the ones you rejected with a reason.
3. Fix what the owner approves, then run `pnpm check`.
4. Put a short report in the PR description: fixed, left for later, rejected, not verified.

## Reviewer prompt

```
You are reviewing the checked-out branch of the repo in the current folder.
Read and follow .claude/skills/pr-review/reviewer.md.
```
