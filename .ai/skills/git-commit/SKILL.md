---
name: git-commit
description: Prepare and execute git commits with conventional commits and safe branch handling. By default, if nothing is staged, stage all current changes unless the user explicitly excludes files.
---

# Git Commit

Run this workflow to commit changes safely.

## Quick invocations
- `git-commit feat`: use type `feat` and infer a concise subject from diff.
- `git-commit fix`: use type `fix` and infer a concise subject from diff.
- `git-commit <type>`: if only type is provided, ask only for missing subject if inference is ambiguous.

## Workflow
1. Show context
- Run `git rev-parse --abbrev-ref HEAD`.
- Run `git status --short`.
- Run `git diff --cached --stat`.

2. Verify staged changes
- If nothing is staged:
  - Stage all changes by default (`git add -A`).
  - If the user specified exclusions, stage all except those paths.
- If there are staged changes already, do not alter staging unless the user asks.
- Show staged summary again with `git diff --cached --stat` after any auto-staging.

3. Handle branch
- If current branch is `main` or `master`, create a new branch before commit.
- Use:
  - `feature/<description>` for feature/refactor/docs/test/chore work.
  - `fix/<description>` for bug fixes.

4. Propose commit message
- Use commit format:
  - Header: `<type>: <subject>`
  - Body: short bullet summary (not exhaustive), 2-5 bullets.
- Do not use scope by default (no `type(scope): ...`).
- Use scope only if the user explicitly asks for it.
- If the user does not specify a type, ask for it before proposing the final message.
- Allowed types (professional/common): `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Pick type by intent:
  - `feat`: add user-facing functionality.
  - `fix`: fix a bug/regression.
  - `docs`: change documentation only.
  - `style`: formatting/style changes without behavior impact.
  - `refactor`: internal restructuring without behavior change.
  - `perf`: performance improvement.
  - `test`: add/update tests.
  - `build`: build system/dependencies/tooling build changes.
  - `ci`: CI/CD pipeline or automation changes.
  - `chore`: maintenance tasks not covered above.
  - `revert`: revert a previous commit.

5. Ask confirmation
- Confirm message and branch before running `git commit`.

6. Commit
- Run `git commit -m "<type>: <subject>" -m "- bullet 1\n- bullet 2"`.

7. Report
- Share commit hash and branch name.

## Guardrails
- Do not amend commits unless explicitly requested.
- Do not use destructive git commands.
- Respect explicit user exclusions when staging.
