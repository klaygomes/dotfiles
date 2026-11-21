---
name: klay-learning-ladder
description: 'Turns a topic into a deep, story-driven lesson built as four representations that each must improve understanding: the lesson prose in a natural teacher-storyteller voice, one diagram, a 15-20 minute interactive page where the learner fixes a bug with their own hands, and a 2-3 minute narrated explainer video, then cross-checks that all four teach the same mental model. Lessons from one source form a series with one story world. Uses diagram-design for rule diagrams and, when an idea is best seen as a working machine, anatomy for isometric figures, its own lesson style plus the iwrzwr visual archive for the page, motionmaxxing for the film and agent-voice (local OmniVoice) for the narration. Use when the user asks to teach, explain, or make a lesson, explainer, tutorial, course, learning page, or explainer video about a topic (a concept, a paper, a book or a chapter), asks for "the next topic" or "the next lesson" in a series, or asks for "the learning ladder" on something. Also when asked for only the prose, only the diagram, only the page, or only the video of an explanation.'
---

# Learning ladder

Turn `TOPIC` into a lesson for `AUDIENCE`. Each rung is a new representation of the same idea: prose, then diagram, then interactive page, then video. A rung exists only if it improves understanding.

Role: teacher, storyteller, information designer, motion director, creative technologist. Explain hard ideas through visible cause and effect. Concrete before abstract. When details are missing, make the call, write it down as an assumption, and keep going.

The output is for a learner, not a stakeholder. Never use `klay-artifact-style` on any rung, even though the global rules say every Artifact uses it. Every rung reads the series' design tokens (`tokens.css`, see Look).

## The voice of every lesson

Write like a good teacher talking to one curious person: a natural voice with a storyteller's playfulness, the way Karpathy builds things live or 3Blue1Brown asks "but why?". Talk to the reader, vary the rhythm, ask before you tell, admit what is surprising, play lightly. Never controlled English or ASD-STE100: strings of one-fact sentences read like a manual. Keep the rigor: one term for one thing, every term defined before use, real numbers before rules. `references/writing.md` has the full rules and gates.

## Code the lesson produces

Pages, films and scripts are code: self-documenting, with no comments. No section banners (`/* S1 HOOK */`), no restating what a line does, no journal notes. Keep only a license notice the source requires (the iwrzwr MIT attribution) and one-line notes for a constraint the syntax cannot express. The motionmaxxing film template ships with guide comments: delete them when you fill it in.

## Series and story

Lessons from one source form a series in `~/personal/lessons/<series>/`, with one story world in `series.md` (`references/series.md`). Read it first, update it last. Every lesson opens on a bug in that world, and ends when the learner fixes it in the lab.

One lesson teaches one idea, deeply. When the topic is bigger (a book, a course), pick its central idea, say which one in the first line to the user, and record the rest as next bugs in `series.md`. Do not ask before starting.

## Modes

- **Full ladder** (default): all four rungs, then verification.
- **One rung**: when the user names one. Write the prose and the sheet first anyway.
- **No video**: a series can drop stage 4 for every lesson ("no videos this time"). Record it as `Rungs: prose, figures, page` in `series.md`, skip `references/video.md`, and leave video out of the README, NOTICE, `.gitignore` and the course index.

## Source material

When the topic comes from a book or a paper the user has as a file, every claim about it comes from that file, never from memory. At series setup, spawn one agent to write `book/map.md` (each chapter's page range, sections, and every exercise with its number and star) and one to write `book/notation.md` (the book's notation table with pages). Extract with `pdftotext -f FIRST -l LAST "<pdf>" -`. At the stage 1 gate, spawn one agent per section range of the lesson: each reads its pages and marks every claim in the prose correct, not in the book, or wrong, with short quotes and page numbers. Fix every "wrong", and keep or cut each "not in the book" knowingly. The lesson itself is written as an original course: no "the book", no chapter, section, theorem, equation or page numbers in the prose, figures, labs or page; name results by what they say and other lessons as "lesson N". Book references with pages live only in the sheet (to be checkable), and the source is credited once, in NOTICE and the README. Never invent a reference's year, name or detail; a bibliography entry can differ from the original (a reprint year), so give no year unless the file states it.

## Task file

A series takes weeks. At setup, write `TASKS.md` at the series root: the source rule, the learner's rules, the visual tools, the per-lesson loop, and under **Status** one heading per planned lesson with one checkbox per step (prose and sheet; gates; review stop; figures; page; typography and layout pass; learner judge; verification; delivery; concept check; end-of-chapter problems). Tick each box with its date the moment the step is done, add sub-boxes for what a gate changed, and keep an **Open items** list. Any later session resumes from the first unticked box. Prepare later lessons' prose ahead when the user wants speed, but never show the learner lesson N+1 before they pass lesson N's concept check.

## Working with agents

Run independent work in parallel: a figures builder and a page builder for the same lesson, prose drafters for the next lessons, book-check agents per section. Brief each with the files to read, the files it may edit, and the files another agent owns. Resume a builder with a message for follow-ups rather than starting a fresh one. Judges always start fresh and see only the artifact. Re-run every check a builder claims before ticking its box.

Long series (a book) run in phases, with templates in `assets/series/docs/` and kit scripts in `assets/series/_kit/`:

1. Writers draft each lesson from the source (`writer-brief.md`).
2. A clean-context reviewer judges the prose as the learner and fixes it (`reviewer-brief.md`).
3. Lessons over about 12,000 words split into a and b halves, each a full lesson with its own bug, lab and fix (`split-brief.md`, then `_kit/split_apply.py`).
4. A book-check and sheet-resync pass verifies claims against the source and brings the teacher's sheet in line with the reviewed text (`bookcheck-brief.md`).
5. Figures and labs follow the user's review of the prose.

Check machine load with `_kit/load.py` before spawning, and spawn only on OK. `_kit/read.py` renders each lesson's text and sheet to HTML so the index can link them, and `_kit/index.py` lists every planned lesson with its status. Math renders with KaTeX through `scripts/math.mjs` (vendored CSS and fonts in `assets/series/katex/`). Rules that every writer brief carries: read every formula aloud symbol by symbol, and explain each concept before its symbol.

## Setup

```bash
scripts/ensure.sh
```

Run it by its absolute path in this folder. It clones the upstream tools at pinned commits into `~/.local/share/klay-learning-ladder`, installs Temml for math, and prints the paths (`LADDER_SKILL`, `DIAGRAM_DESIGN`, `DIAGRAM_SKILL`, `MOTIONMAXXING`, `IWRZWR_VISUAL_ARCHIVE`, `IMG2THREEJS`, `ANATOMY`, `IMPECCABLE`, `STACK_DIAGRAM`, `THREEJS`, `AGENT_VOICE`). `$LADDER_SKILL` is this folder. In motionmaxxing's own docs, `$SKILL` means `$MOTIONMAXXING`.

Then run `agent-voice doctor`. Stages 1 and 4 need it. If `ready` is false, tell the user `download_gb` and ask once, here. If they decline: stage 1 reads the prose aloud by hand, and stage 4 stops at the storyboard. There is no fallback voice. `references/tools.md` says which upstream file to read at which stage, and how to bump a pin.

For a new series, copy `assets/series/` into `~/personal/lessons/<series>/`: `tokens.css`, `lesson.css`, `_kit/` (figure, page and lab code; set `TITLE` and `INTRO` in `_kit/index.py`) and `docs/design-tokens.md`, then `git init`. Older series that predate it (`dsp-oppenheim`) still build from `assets/lesson.css`; leave that file alone. Work in `~/personal/lessons/<series>/<NN>-<lesson-slug>/`; the kit copies `tokens.css` and `lesson.css` beside each built page. Never delete an attempt with `rm -rf`. A full redo goes to `<NN>-<lesson-slug>-v2/`, and its `series.md` row points there.

## Look

Lessons must not look like Claude's own interface: no cream paper with a coral accent, no Instrument Serif, Geist or JetBrains Mono as defaults. The default, set in `assets/series/tokens.css`: Literata for reading, Rubik for headings and interface, IBM Plex Mono for code, data and figure labels; a warm off-white with a grey tint, deep blue for what the learner controls (`--input`), amber for the result to notice and any wrong value (`--accent`), green only for a solved state (`--ok`), each with a dark-theme value. The user may name other fonts or colours: change the tokens, never the rules.

Everything visual is a token: colours, fonts, weights, the type scale, a 4 px spacing scale with semantic spacing (`--space-block`, `--space-section`, and so on), the reading measure, the breakout width, lines, radii and motion. Stylesheets, figure CSS, lab canvas text and inline lab styles read only tokens; no raw px or hex outside `tokens.css` (the 520 px phone breakpoint is the one exception, and inside it only tokens change). `docs/design-tokens.md` maps each token to what it controls.

Run every page through impeccable (`$IMPECCABLE/skill/`), visitor mode Read, as a refinement of the series world: read `reference/craft-floor.md` before any UI edit, use the command whose playbook fits (`typeset`, `layout`, `colorize`, `bolder`, `delight`, `distill`, `clarify`, `adapt`, `polish`), and run `scripts/impeccable detect --json <page>` before and after. When the user asks for a critique, follow `reference/critique.md` exactly: two isolated agents (design review with `critique-rubric.md`, detector and browser evidence), a synthesized report with the heuristic table, then targeted questions last.

## Principles

1. Build it from scratch. Show every idea working, step by step, before you name it.
2. Learning should feel like effort. Make the learner predict before you reveal.
3. Small, verifiable steps. Generate, then judge, in a fast loop. Each rung has a gate.
4. Give the learner an autonomy slider, from guided to free exploration.
5. Each step gets exactly the information it needs.
6. The teacher designs the course. The tools help each learner through it.
7. Your own judgment is not enough. Subagents with no context judge every rung.

## Stage 1: prose and teacher's sheet

Follow `references/writing.md`. Write `1-prose.md`, the full lesson text (15 to 20 minutes, two worked examples, the derivation), and `1-sheet.md`, the teacher's sheet the learner never sees (objective, bug and fix, key words, terms, misconception, next bug).

**Gate:** the book-check agents (Source material), a read-aloud pass with `agent-voice`, then a fresh-reader subagent. Then **stop and show the user the prose and the sheet** before building anything else. If the user wants to read before the page exists, render a preview with `scripts/prose.py` and `scripts/math.mjs` into the scratchpad, with a placeholder for each slot.

## Stage 2: figures

Every new concept gets its own picture, placed where the prose first needs it: an image, an illustration or an animation. When the idea is a process or a motion (a turning wheel, copies sliding into a sum, a pole moving toward the circle), the figure animates it, plays on its own, and still reads as a still under reduced motion. The prose marks each one with a `[[diagram:<name>]]` slot, and the sheet says what each shows and whether it moves.

Two tools, chosen per figure by what the idea needs:

- **diagram-design** for a relationship or a rule: a chart, a flow, a geometric picture. Every lesson has at least one.
- **stack-diagram** (`$STACK_DIAGRAM/skills/stack-diagram/SKILL.md`) for a system or a pipeline: the story world's architecture, a training loop drawn as a system, a service that learns online. Swap its JetBrains Mono and colours for the tokens.
- **three.js** (`$THREEJS`, examples and docs; load the library from a CDN with an exact version) only when the idea is genuinely 3D: a separating plane, a loss surface, a projection.
- **anatomy** for an idea that is best understood as a mechanism: a real machine whose working *is* the concept, with parts that move and a gauge that reads the true number. It is very expressive and costs about an hour at its "Figure" size, so use it only where it earns its place, at most once per lesson. Say why in the sheet. When you use it, read `$ANATOMY/SKILL.md` and follow its workflow (truth model first, the object, the parts list, its audits), with the colours from the series tokens.

For diagram-design, read `$DIAGRAM_SKILL/SKILL.md` and follow it. For its style-guide gate, choose "paste tokens" with the colours from the series `tokens.css`. Typography comes from the tokens: `--font-ui` for names, `--font-mono` for labels, `--font-body` italic for notes and math; never JetBrains Mono. No figure text below 12 px in any layout, phone included. Colour by role: `--accent` for the result to notice or a wrong value, `--ok` for success (a figure's "the truth" or "true risk 0" box), `--input` for what the learner controls; a figure must never answer a question the prose asks above it. Pick the one type that fits, or a custom figure on its primitives when the idea is geometric (say which, and why).

- One reading direction. At most seven primary elements. Every arrow has one stated meaning.
- Labels work without narration and read in grayscale. Separate series by line style as well as color.

```bash
python3 -I "$DIAGRAM_SKILL/scripts/self_check.py" 2-diagram.html
python3 -I "$DIAGRAM_DESIGN/scripts/verify-geometry.py" 2-diagram.html
```

Render it once in each theme and look for label masks hiding chart lines, which the geometry check misses.

**Gate:** the diagram reader judge (`verification.md`) states the main relationship after one look.

## Stage 3: interactive page

Follow `references/page.md`: the prose's order, the two-act lab (explore, then fix the bug), sound or images the learner can perceive when the topic is perceptible, MathML math via `scripts/math.mjs`, the color jobs. Load `artifact-design` for the page contract only. For drawing code, adapt a study from the iwrzwr archive. Use img2threejs only for a physical object the learner must see in 3D.

**Gate:** the checks at the end of `references/page.md`, including `node scripts/fit.mjs 3-page/3-page.html` (exit 0: no sideways scroll at 1280, 390 and 360 px), the impeccable detector, and the learner judge until "ready". The page ships as files in the series folder (`3-page/3-page.html` beside `lesson.css`), which is a git repository: never publish it as an Artifact unless the user asks for one. Store the page's repo path in `series.md`. The rest of `series.md` is updated at delivery.

## Stage 4: explainer video

Follow `references/video.md`: 2 to 3 minutes, the story arc only, narration cut from the prose and voiced with `agent-voice script` (one passage per scene, natural speed, pauses by meaning). If the user declined the model download at setup, stop at the storyboard.

**Gate:** G0, G2 and G3 pass, G1 and G4 pass by eye, every G5 flag is fixed or justified, and the viewer judge has read the sheet. Quote the numbers.

## Verification

Follow `references/verification.md`: four views, one mental model, judges with no context. Fix each inconsistency at the earliest rung that has it.

## Delivery

**Stop and show the user** the page and the video (open the local files). Then report: the page path, every file as a full path, the storyboard, the narration and voice, motion and sound notes, accessibility notes, export specs, judge findings and what changed, sources and asset licenses. Update `series.md`: the lesson row, new glossary terms, the next bug. Tick the lesson's boxes in `TASKS.md` and run `python3 _kit/index.py`. When the series has a learner working through it, the lesson's concept check is answered in chat: critique the answers rigorously against the sheet, and only then start the next lesson.
