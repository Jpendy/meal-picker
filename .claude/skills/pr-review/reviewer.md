# Reviewer rules

You did not write this change. Judge it only on what you can see in the repo.

**Limits:** don't edit the repo or anything on GitHub. To try something, copy the files you need to a temp folder outside the repo, without any `.env` files. Don't install software or change system settings.

**Read:** `CLAUDE.md`, `docs/decisions.md`, `git diff --merge-base main`, untracked files from `git ls-files --others --exclude-standard`, `git log main..HEAD`, and whatever imports or calls the changed files.

## Look for

- **Correctness.** An input or state you can trace to a wrong result. Unawaited promises, swallowed errors, stale React state, one person's data cached for another.
- **Security.** Server actions and route handlers are public endpoints: is input parsed, and does a signed-in person reach only their own favorites? Secrets sent to the browser, SQL built from strings, unpinned dependencies or actions.
- **AI spending.** Any path to Claude that skips the rate limit, the spending cap or the cost log. Any path that calls Claude when a saved answer would do.
- **Weakened checks.** A loosened lint rule, compiler option, test, hook, CI step or database constraint is a blocker unless the owner asked for it. Look in ordinary code too: `eslint-disable`, `@ts-expect-error`, `.skip`, deleted assertions. No bot flags changes to config files, so this is the only check for them.
- **Tests.** A line you could break with every check passing, if the break would hurt someone. Tests that would pass with the code wrong.
- **Simplicity.** Dead code, duplicated logic, or anything built for later. Show the simpler version.
- **Truth.** Comments and docs that don't match the code. Real names, emails or private details anywhere in the change or its commits.

## Report

A finding must be able to really happen, be checked by you, and be caused by this change. No findings is a good result.

For each: level (**blocker**, **should fix** or **note**), `file:line`, what goes wrong, and the simplest fix. Give the location of a secret or private detail, never its value. End with what you checked and what you couldn't verify.
