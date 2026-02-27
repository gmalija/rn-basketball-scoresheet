---
name: pr-create
description: Create a pull request from the current branch, including review of uncommitted changes, commit/push, gh pr creation, and optional merge verification.
---

# PR Create

Use this workflow when the user asks to create a pull request.

## Quick invocations
- `pr-create`: prepare and create a PR from current branch to `develop` by default.
- `pr-create --base <branch>`: create PR against a specific base branch.
- `pr-create --merge`: create PR and merge it once mergeable/checks allow it.
- `pr-create --merge --method <merge|squash|rebase>`: explicit merge strategy.

## Workflow
1. Gather context
- Run `git rev-parse --abbrev-ref HEAD`.
- Run `git status --short`.
- Run `git diff --stat`.

2. Resolve base branch
- Use `develop` as default base branch.
- If the user passes `--base <branch>`, use that instead.
- Confirm remote base exists with `git ls-remote --heads origin <base>`.

3. Handle uncommitted changes
- If there are local changes, review them with `git diff`.
- Commit them before PR creation (use `git-commit` skill if appropriate).

4. Ensure branch is pushed
- Check upstream with `git rev-parse --abbrev-ref --symbolic-full-name @{u}`.
- If no upstream exists, run `git push -u origin <branch>`.
- Otherwise run `git push`.

5. Review PR diff
- Run `git diff origin/<base>... --stat`.
- Optionally run `git diff origin/<base>...` for summary notes.

6. Create PR
- Run `gh pr create --base <base> --title "<title>" --body "<body>"`.
- Keep title under 80 chars.
- Keep description concise (normally under 5 sentences unless user asked otherwise).
- If `.github/pull_request_template.md` exists, follow it.

7. Optional merge (`--merge` or explicit user request)
- Read PR status with:
  - `gh pr view --json number,url,baseRefName,headRefName,mergeable,mergeStateStatus`.
- Resolve merge method:
  - If the user set `--method`, use it.
  - Otherwise default to `merge` to preserve branch topology in history/graph.
  - Use `squash` only when explicitly requested.
- If merge is blocked by required checks/reviews and user asked `--merge`, use:
  - `gh pr merge --<method> --auto --delete-branch`.
- If merge is immediately allowed, use:
  - `gh pr merge --<method> --delete-branch`.
- Verify final state:
  - `gh pr view --json state,mergedAt,mergeCommit`.
- Report clearly whether it is merged now or auto-merge is armed and pending checks.

8. Post-merge sync (important in worktrees)
- Run `git fetch origin --prune`.
- Confirm base tip includes the merge commit:
  - `git log --oneline -n 1 origin/<base>`.
- If local `<base>` is checked out in another worktree, explicitly tell the user to update it there:
  - `git switch <base> && git pull --ff-only`.
- Explain behavior by method:
  - `merge`: branch join is visible in graph.
  - `squash`: PR commits are condensed into one new commit on base (expected to look detached).
  - `rebase`: linear history without merge commit.

9. Report
- Share PR URL.
- Share base/head, commit range, and any residual risks.
- If merge was requested, include merge outcome and target branch confirmation.

## Guardrails
- Do not use force-push unless user explicitly asks.
- Do not include unrelated changes.
- If `gh` auth fails, stop and ask user to run `gh auth login`.
- Do not merge unless user requested `--merge` or explicitly asked to merge.
- Do not assume `--delete-branch` removes local branch in multi-worktree setups; verify remote and report local cleanup steps.
