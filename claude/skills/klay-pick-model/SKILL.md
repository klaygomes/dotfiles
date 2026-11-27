---
name: klay-pick-model
description: Picks the right model for the job and keeps token use low. Automatically invoke, without waiting for the user to ask, at the start of every new task, before the first search, read, edit, or subagent call. Trigger on phrases like "let's start on", "I want to work on", "new task", "implement", "fix", "investigate", "build", or any fresh request that is not a follow-up to work already in progress. Opus is reserved for layout and visual design.
---

# Pick the model, spend tokens on purpose

Run this once per new task, in one short pass, before doing any work. Do not re-run it for follow-ups on the same task.

## 1. Classify the task

| Task shape | Model | Why |
| --- | --- | --- |
| Layout, UI structure, visual design, spacing, responsive behavior, Figma to code, artifact page design | `opus` | Spatial and aesthetic judgment is where it pays off |
| Architecture decisions, hard debugging with no clear cause, security review | `opus` | Only when the cost of a wrong call is high |
| Feature work, refactors, tests, code review, multi-file edits | `sonnet` | Default for implementation |
| Search, grep sweeps, file lookup, log or CI output triage, formatting, renames, boilerplate | `haiku` | Cheap and fast, no deep reasoning needed |

When a task mixes shapes, split it: layout goes to Opus, the rest stays on the cheaper model.

## 2. Apply it

- The main session model cannot be switched by a skill. If the main session is on the wrong model for the whole task, tell the user in one line and suggest `/model <name>`.
- For parts of a task, delegate with the Agent tool and set `model` explicitly (`haiku`, `sonnet`, `opus`). Omitting it inherits the expensive parent model.
- Do not delegate what takes a handful of tool calls. Subagents cost more than they save on small lookups.

## 3. Stay token aware

1. Search before reading. Use `grep` or the Explore agent, then read only the lines needed (`offset`, `limit`).
2. Never dump large outputs into context. Pipe through `head`, `tail`, `jq`, or `grep`.
3. Do not re-read files already in the conversation.
4. Run independent tool calls in parallel in one message.
5. Keep reports short: findings and decisions, not narration.
6. Prefer one focused subagent over several overlapping ones.

## 4. Announce in one line

Before starting, state the choice in a single line, for example:

`Model: sonnet for the handler change, haiku for the log triage, opus only if layout comes up.`

Then proceed. No tables, no options list.
