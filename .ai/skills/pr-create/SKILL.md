---
name: pr-create
description: Create a pull request from the current branch, including review of uncommitted changes, commit/push, and gh pr creation with a concise template-aligned description.
---

# PR Create

Use this workflow when the user asks to create a pull request.

## Quick invocations
- `pr-create`: prepare and create a PR from current branch to the default base branch.
- `pr-create --base <branch>`: create PR against a specific base branch.

## Workflow
1. Gather context
- Run `git rev-parse --abbrev-ref HEAD`.
- Run `git status --short`.
- Run `git diff --stat`.

2. Handle uncommitted changes
- If there are local changes, review them with `git diff`.
- Commit them before PR creation (use `git-commit` skill if appropriate).

3. Ensure branch is pushed
- Check upstream with `git rev-parse --abbrev-ref --symbolic-full-name @{u}`.
- If no upstream exists, run `git push -u origin <branch>`.
- Otherwise run `git push`.

4. Review PR diff
- Run `git diff origin/<base>... --stat`.
- Optionally run `git diff origin/<base>...` for summary notes.

5. Create PR
- Run `gh pr create --base <base> --title "<title>" --body "<body>"`.
- Keep title under 80 chars.
- Keep description concise (normally under 5 sentences unless user asked otherwise).
- If `.github/pull_request_template.md` exists, follow it.

6. Report
- Share PR URL.
- Share base/head, commit range, and any residual risks.

## Guardrails
- Do not use force-push unless user explicitly asks.
- Do not include unrelated changes.
- If `gh` auth fails, stop and ask user to run `gh auth login`.
