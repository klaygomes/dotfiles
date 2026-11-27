---
name: klay-guardrails
description: Rules for reviewer briefs, fix re-reviews, absence claims, missing data, backfills, ownership across repos and a few tool quirks. Automatically invoke, without waiting for the user to ask, before briefing a reviewer or audit subagent, before re-reviewing a fix for a review comment, before saying something was not done or does not exist, before writing a backfill or data fix, before calling missing data unrecoverable or deciding to skip or retry on it, before calling a cause upstream or another team's, before choosing where a fix goes, and before using the qred-postgres MCP, Jira JQL output in jq, zsh loops over lists, or the chrome-devtools MCP. Trigger phrases include "review this PR", "independent review", "audit", "verify with agents", "is X done", "did we update", "backfill", "query the db", "check grants".
---

# Guardrails

```mermaid
flowchart LR
  A[About to act] --> B{Which kind?}
  B -->|brief a reviewer / re-review a fix| R[1. Reviews]
  B -->|claim something is missing| C[2. Absence claims]
  B -->|backfill, data fix, missing data| D[3. Data]
  B -->|tool call| T[5. Tools]
  B -->|stuck at a repo or team boundary| O[4. Ownership]
```

## 1. Reviews

### 1.1 Invariants hold across attempts

Code that commits state and can then retry (SQS, Lambda retry, DLQ redrive, cron) is reviewed
across attempts, not per attempt. The brief asks:

- Commit state, fail, let the world change, retry. Does every business invariant still hold?
- For each piece of state that outlives a transaction, who finishes or cleans it up on every
  branch the next attempt can take?
- A decision table: decision at attempt 1 x decision at attempt 2 x outcome.

### 1.2 Briefs name invariants, not answers

The brief gives the code and the invariants ("partner always wins", "pay once"). It never states
the intended behaviour as fact or asks a yes/no question that bounds the search. Phrase items as
"find every way X can break", not "confirm that X does Y" or "check it does not duplicate".

### 1.3 Findings are paired before ranking

Every reviewer ends with a pass that pairs each finding with every other finding and every retry
path, and re-ranks any pair that escalates. A LOW finding is accepted only after that pass.

### 1.4 Named test gaps become tests

A missing test a reviewer names for a failure path is written before merge, or the PR records why
not.

### 1.5 Fixes are checked against the invariant

A fix for a review comment is verified against the invariant, not the comment's literal request.
Compare the scope of the guarantee (statement, transaction, attempt, message, forever) with the
lifetime of the state it protects. A lock scoped to one attempt does not protect a row that
survives to the next attempt.

### 1.6 Deploy safety and correctness are separate verdicts

"Disabled behind a flag or rule, so dark in prod" makes a change safe to deploy. It says nothing
about correctness. Every report states the two verdicts separately.

## 2. Absence claims

"X was not done", "there is no Y" and "Z was not updated" require a search of every place it
could live first: all related repos, open and merged PRs, unmerged branches, worktrees, and other
sessions' work.

```bash
gh search prs --owner qred "<ticket>"
gh pr list -R qred/<repo> --state all --search "<ticket>"
git branch -a --list "*<ticket>*"
```

## 3. Data

### 3.1 Backfills copy the original timestamp

A backfilled row whose `created` column feeds business logic copies the source row's timestamp,
never `now()`. The commission engine skips a partner as deactivated when
`deactivationDate < hubRow.created`, so `now()` flips that check for old applications.

### 3.2 A backfill needs a consumer that requires it

Read the consumer first. When a missing row leads to a clean skip and the triggering event fires
once, history needs no backfill.

### 3.3 Missing data gets a root cause before a verdict

"Unrecoverable", "external", "nothing we can do" and "skip it" are verdicts about missing data.
Each one requires, first:

1. **Origin.** Find every writer of the field across all repos (`git grep -i -E
   "field_name|fieldName" origin/HEAD` in each clone, legacy monolith included) and read what the
   value is. A value Qred generates can always be generated again.
2. **Time series.** Query the null rate by creation month in prod. A jump on a date is a
   regression with a cause, not a property of the data.
3. **Path.** Trace the create path that leaves it empty (service A calls B calls C) to the line
   that should set it.

Only then pick the handling: fix the writer and backfill, or skip. A retry, DLQ or alert policy
decided before steps 1 to 3 is a guess.

## 4. Ownership

Every repo on the mission's call path is ours to investigate and fix. "Upstream", "outside these
PRs" and "another team's problem" are not conclusions. Trace the cause to a file and line, then
either fix it or, when CODEOWNERS names another team, open the fix as a PR for their review and
say so. Never stop at a boundary without the cause, the line, and a proposed change.

### 4.1 Fix the cause, not the effect

A fix goes where the defect is created, not where it is noticed. Skipping, retrying, defaulting,
swallowing, special-casing or alerting at the consumer only hides the effect while the producer
keeps creating it.

**How to apply:** before writing a fix, name the line that produces the bad state. The fix
changes that line (plus a backfill for the state it already produced). A consumer-side guard is
added only alongside the cause fix, as defence in depth, never instead of it. When the cause sits
in another team's repo, the cause fix is still the deliverable: a PR for their review (section 4).

## 5. Tools

| Tool | Behaviour | Do this |
| --- | --- | --- |
| qred-postgres MCP | Rejects any SQL containing `UPDATE`, `INSERT` and similar keywords, even inside a string literal | Check grants through `pg_class.relacl`, `pg_attribute.attacl`, `pg_auth_members` |
| qred-postgres MCP | 502/504 on the dev `bo` cluster usually means the role's connection cap is hit | Do not retry in a loop. Wait, or report it |
| Atlassian MCP JQL | Results sit under `.data.issues`, not `.issues` | `jq '.data.issues[]'` |
| zsh | `$var` is not word-split, so `set -- $list` and `for i in $ids` see one item | Use `${=var}`, `"${(@f)var}"`, or `while read` |
| chrome-devtools MCP | "browser already running" means another session holds the profile | Do not kill it. Ask the user to do the browser step, or wait |
| Shared scratchpad | Parallel agents share it, so a generic name such as `pr-body.md` gets overwritten by another agent and published on the wrong PR | Every brief tells the agent to name temp files `<repo>-<pr>-<purpose>`, re-read the file right before `gh pr create/edit --body-file`, and check the body live afterwards |

## Adding a rule

State the rule in the present tense, add the check or command that applies it, and file it under
the matching section. No history, no PR or ticket references.
