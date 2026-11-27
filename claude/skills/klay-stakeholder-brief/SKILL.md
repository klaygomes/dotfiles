---
name: klay-stakeholder-brief
description: 'Writes a short, non-technical Word brief (.docx, two pages at most) that explains a change to stakeholders and designers in three sections: What, Why, How (suggestion). Plain language, one table or visual per section, optional layout mockup image. Use when the user asks for a Word document, docx, brief, one-pager or explainer for stakeholders, designers, product or business people, or asks to "teach users what this means" without technical detail.'
---

# Stakeholder brief

A Word document that a product owner or designer can read in two minutes and act on. It explains
what changed, why it matters, and what we suggest doing. Never how the code works.

Files in this skill (`~/.claude/skills/klay-stakeholder-brief`):

| File | Purpose |
| --- | --- |
| `scripts/ensure.sh` | Installs the pinned `docx` package once under `~/.local/share/klay-stakeholder-brief` |
| `scripts/build.js` | Renders a JSON spec into the `.docx` (fixed house style) |
| `scripts/check.sh` | Word budget, em dash scan, page-1 render |
| `examples/spec.example.json` | A complete spec to copy |
| `templates/mockup.html` | Two-state layout mockup for "show me how it would look" |

## Rules

- **Three sections, in this order:** `What`, `Why`, `How (suggestion)`. No other top-level headings.
- **Two pages at most.** About 400 words of text; a full-width image costs roughly 120 words of space.
- **Non-technical.** No code, field names, JSON, endpoints, log lines or internal ids. Name things
  the way a customer or designer sees them. If a technical term is unavoidable, explain it in five
  words.
- **What:** one or two sentences, then one table that a designer can use as a reference (at most
  seven rows). Highlight the rows that need action.
- **Why:** one picture of the flow (`flow` block, highlight where it goes wrong), then two or three
  bullets with the evidence. Put the numbers in bold. Round numbers ("about 45%") and keep claims to
  what the data proves.
- **How (suggestion):** three or four numbered steps phrased as suggestions, then the suggested
  wording table or a mockup image. The team that owns the screen decides; the brief proposes.
- No em dashes. Short sentences. No closing summary.
- **Public repo hygiene:** this skill is generic. Never write company, customer or ticket data into
  the skill files; keep each brief's spec and output in the session scratchpad.

## Workflow

1. Collect the facts first (data, decisions, screenshots). Every number in the brief must come from
   something verified in the session.
2. Write `<scratchpad>/<slug>/spec.json`, starting from `examples/spec.example.json`.
3. Build and check:

   ```bash
   SKILL=~/.claude/skills/klay-stakeholder-brief
   bash "$SKILL/scripts/ensure.sh" >/dev/null
   node "$SKILL/scripts/build.js" spec.json brief.docx
   bash "$SKILL/scripts/check.sh" brief.docx
   ```

4. Read the page-1 PNG that `check.sh` prints. If the word budget fails, cut text; do not shrink fonts.
5. Give the user the full absolute path of the `.docx`.

`check.sh` uses macOS `textutil` and Quick Look, which render page 1 only. Say so when reporting;
the page count beyond page 1 is an estimate from the word budget.

## Spec format

```json
{
  "kicker": "optional small line above the title",
  "title": "Plain-language title",
  "subtitle": "Audience, month and year, optional reference",
  "sections": [{ "heading": "What", "blocks": [] }]
}
```

Blocks (`**bold**` and `[text](url)` links work inside any text):

| `type` | Fields | Use for |
| --- | --- | --- |
| `paragraph` | `text` | One or two sentences |
| `bullets` | `items` | Evidence, short facts |
| `steps` | `items` | Numbered suggestions |
| `table` | `columns`, `rows`, `widths` (relative), `highlight` (row indexes) | Reference lists, suggested wording |
| `flow` | `steps` as `[title, subtitle]`, `highlight` (step indexes) | The journey, where it breaks |
| `callout` | `title`, `lines`, `tone` (`info` or `muted`) | Where to find something, contacts |
| `image` | `path` (PNG, relative to the spec), `width` (px, max 600), `caption` | Mockups, screenshots |

## Layout mockup

When the user asks to see how a suggestion would look:

1. Capture today's screen (product, staging, or a session replay) so the mockup copies the real
   layout, colors and wording.
2. Copy `templates/mockup.html` to the scratchpad, set the `:root` tokens from that screen, and
   rebuild the two frames: before choosing, after choosing. Wrap only new elements in `class="new"`
   so they get the dashed marker.
3. Open it with chrome-devtools (`navigate_page` to the `file://` URL, add `?v=N` after edits to
   bypass the cache) and save a full-page screenshot as PNG.
4. Hand over the PNG on its own, or add it to the spec as an `image` block if it fits the two pages.

Write the mockup copy in the market language of the screen it imitates, and say which text is
yours where the source screen was masked or unreadable.
