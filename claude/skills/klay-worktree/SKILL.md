---
name: klay-worktree
description: "Create and bootstrap a git worktree for a task (branch from the default branch, nvm, install, env symlinks, type-check), or rebase a branch in a temporary worktree without touching the main checkout."
when_to_use: "Only when the user asks for a worktree: 'work in a worktree', 'set up a worktree', 'parallel branch', 'rebase in a worktree'. Never on a plain 'fix X' or 'work on Y'. Skip creation when already inside a worktree."
argument-hint: "<ticket and task, e.g. 'OB-4708 add webid sessions table'>"
allowed-tools: Bash(git *) Bash(npm *) Bash(yarn *) Bash(npx *) Bash(ln *) Bash(ls *) Bash(test *) EnterWorktree ExitWorktree
---

# klay-worktree

**Task:** $ARGUMENTS

Worktrees live in `<repo-root>/.claude/worktrees/<branch>`.

## Create a worktree

### 1. Check

```bash
git rev-parse --git-dir --git-common-dir
git worktree list
```

If the two paths differ you are already in a worktree: stop. If a worktree for this branch exists, enter it with `EnterWorktree` (`path`) and skip to step 4.

### 2. Name the branch

`<TICKET>-<kebab-slug>`, ticket in uppercase and first, 50 characters at most: `OB-4708-add-webid-sessions-table`. Ask for the ticket if none was given. Commit messages take their prefix from it.

### 3. Create and enter

```bash
ROOT=$(git rev-parse --show-toplevel)
git check-ignore -q "$ROOT/.claude/worktrees/" || echo ".claude/worktrees/" >> "$ROOT/.git/info/exclude"
git fetch origin
BASE=$(git symbolic-ref --short refs/remotes/origin/HEAD)
git worktree add --no-track "$ROOT/.claude/worktrees/<branch>" -b <branch> "$BASE"
```

| Branch already exists | Replace the last line with |
| --- | --- |
| locally | `git worktree add "$ROOT/.claude/worktrees/<branch>" <branch>` |
| only on origin | `git worktree add "$ROOT/.claude/worktrees/<branch>" --track -b <branch> origin/<branch>` |

Then call `EnterWorktree` with `path` set to the new directory. Every later command runs there.

### 4. Install

nvm is a shell function and shell state does not persist between calls, so source, switch and install in one command:

```bash
export NVM_DIR="${NVM_DIR:-${XDG_CONFIG_HOME:-$HOME/.config}/nvm}"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
{ [ -f .nvmrc ] || [ -f .node-version ]; } && nvm install && nvm use
if [ -f yarn.lock ]; then yarn install --frozen-lockfile; else npm ci; fi
```

### 5. Link local files

Gitignored files are absent from a new worktree. Link the ones the main checkout has:

```bash
MAIN=$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")
for f in .env env.json .env.local.json cdk.context.json; do
  test -f "$MAIN/$f" && ln -sf "$MAIN/$f" "$f"
done
```

### 6. Baseline

Run the first script that exists in `package.json`: `compile`, `typecheck`, otherwise `npx tsc --noEmit`. If it fails, show the error and ask whether to continue.

### 7. Report

Print the path, branch, base, Node version, linked files and baseline result.

## Remove a worktree

Call `ExitWorktree` with `action: "keep"` to return to the main checkout, then:

```bash
git worktree remove .claude/worktrees/<branch>
git branch -d <branch>
```

Delete the branch only after the PR is merged. Ask before using `--force` on a worktree with uncommitted changes. `git worktree prune` clears entries whose directory was deleted by hand.

## Rebase a branch in a temporary worktree

Rebases without disturbing the main checkout or a running dev server. Do not install dependencies here.

Git refuses to check out one branch in two worktrees. If the main checkout is on the branch, make sure `git status` is clean (step 4 discards uncommitted changes), then run `git checkout --detach`.

```bash
# 1. Temporary worktree
git worktree add .claude/worktrees/rebase-<branch> <branch>
cd .claude/worktrees/rebase-<branch>

# 2. Rebase and push. Use a full fetch: `git fetch origin main` leaves origin/main stale.
git fetch origin
git rebase origin/<default-branch>
git push --force-with-lease origin <branch>

# 3. Clean up
cd <repo-root>
git worktree remove .claude/worktrees/rebase-<branch>

# 4. Sync the main checkout, which still has the pre-rebase commits
git checkout <branch>
git fetch origin <branch>
git reset --hard origin/<branch>

# 5. Verify: both must print the same commit
git merge-base HEAD origin/<default-branch>
git rev-parse origin/<default-branch>
```

On conflicts: `git status`, resolve each file, `git add <file>`, `git rebase --continue`, repeat.
