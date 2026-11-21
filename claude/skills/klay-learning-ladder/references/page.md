# Stage 3: the page

The page is the prose from stage 1, laid out for a learner, with the lab where the prose says "try it". It is not a stakeholder memo: never use `klay-artifact-style`. The series' `tokens.css` holds every visual value and `lesson.css` the base components; the kit copies both beside the page.

Load `artifact-design` for the page contract only: no doctype of your own, a short `<title>`, theme tokens, a 16px gutter. Its house-style rules do not apply.

The page takes 15 to 20 minutes: the prose's length plus the two lab acts.

Link the two stylesheets in the shell; `tokens.css` imports the fonts itself, so the font choice lives in one place:

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="lesson.css">
```

## Layout and type

Impeccable's Read mode, applied (see SKILL.md, Look):

- One centred reading column at `--layout-measure` (35em, about 70 characters a line). Figures and labs break out to `--layout-breakout`, evenly on both sides; display math, tables, code and callouts stay inside the column. Never left-align the text inside a wider box.
- Headings in `--font-title`, more space above a heading than below it. Body in a reading face, never monospace; monospace only for code, data and small labels.
- No eyebrow above the title: the header is a breadcrumb back to the course index, the title, and the bug as the opening question in the body face.
- The kit adds a contents list after the header when a lesson has four or more sections. Fold a long side argument (a full independence proof) behind `more=` in `build.py`, keeping its conclusion visible.
- Typographic quotes and apostrophes in the prose (curly, also after `**`); primes inside math stay straight.
- Worked tables: headers wrap, the first column shrinks to its content, phone sizes come from tokens. Inline math that could overflow scrolls inside itself.
- Theme the browser surfaces from the palette: selection, focus ring, caret, link underline.

## Order

The prose's order (`writing.md`) is the page's order. The lab appears twice, as two acts of one tool:

| Prose section | On the page |
|---|---|
| The bug | breadcrumb, title, the bug as the opening question, then the contents list |
| Worked example 1 | a `table.alt` or `ol.steps` the reader follows sample by sample |
| Lab act 1: explore | the lab, open on the bug's case: predict, reveal, slider, pin and compare |
| The rule | the stage 2 diagram, inline SVG |
| (optional) The machine | an anatomy figure, where the prose first shows the mechanism at work; inline its built SVG and live script |
| Worked example 2 | second table, where the first rule is not enough |
| The derivation | MathML formulas, one step per line, each with its plain sentence |
| Deeper idea | prose with a small inline figure if it needs one |
| Lab act 2: fix the bug | the same lab in challenge mode |
| What people get wrong | `.myth` block |
| Recap and next bug | `ol.steps` and a last line with the cliffhanger |

## The lab

One `.lab` element, reused by both acts, so the reader learns one tool.

**Act 1, explore.** The input is locked until the reader predicts. The answer comes with a "Right." or "Not X." and one sentence of why. Then the slider moves one real input from its minimum to its maximum, and the readout explains each region (below a limit, at it, above it, at the extreme). "Pin this" draws the frozen state dashed in `--input` and compares it to the current one.

**Act 2, fix the bug.** A button "Fix the bug" reframes the lab: a new case from the story (for example "the whine moved to a random frequency"), and the reader moves the control that fixes it. Every wrong try gets specific feedback that names the error in the reader's terms ("the whine is still there: it passes 2%"), never its direction and distance ("the whine is 1,000 Hz lower"), which turns the fix into hot and cold. Hide any mark that gives the case's answer away (the whine's pitch on a meter) until the reader has used the sense or the rule that should find it. Success plays the story's ending in the readout. Give a new case on "Try another". Scale every percentage in a challenge against the same reference the lesson teaches (if the prose compares with 0 Hz, so does the lab), and draw the cases so that reference stays the loudest tone at every setting that could solve them. When the reader leaves that range, show the honest share past 100% as "past the bar" and say why in the lesson's terms. Show "unstable" instead of numbers when the filter is unstable.

The fix must be earned, never lucky. When the lesson's theory gives a guarantee (a probability bound, a stability margin), award success only when the learner's setting meets it, not when one run happens to come out right; a lucky run gets its own message with the actual chance at that setting and asks for more, without giving the number. Tune the budget by simulation so every solvable case sits well inside the controls and the default setting fails.

Hide the hidden truth (which feature is real, which hypothesis is right) until the learner has predicted and acted, and draw a new one on Reset. Every symbol the lab shows (h₁…h₁₀, a class name, ∧) is defined in the prose or in a one-line note in the lab before the learner meets it.

Give the climax weight: the button that opens act 2 is a filled primary button named for the story ("Fix the bug: open this week's challenge"), and success has its own state in `--ok` (a panel with a full border, a headline, the solved value in `--ok`, and the story's number changing, such as junk in the inbox counting down). Never colour a success value with `--accent`. Both lab acts render at the same width. On a phone the controls stay compact (a 2×2 choice grid, slider and action on one row, 44 px targets).

**When the topic is perceptible, let the reader perceive it.** If the lesson is about sound, a "Play" button plays it through the lab's current state. Run the lesson's own difference equation in JavaScript, at the lesson's sample rate, then play the result from an `AudioBuffer` created at that rate. Do not use `IIRFilterNode`: it runs at the device's rate (usually 48 kHz), which moves every zero and pole to the wrong pitch. Re-render when a control changes and restart at the same offset. Start audio only on a click, cap the gain at about 0.3, refuse to play an unstable filter, and offer "Stop" and a filter on/off switch. Embed short clips (a sentence from `agent-voice speak`, resampled to the lesson's rate, under 150 KB) as base64, and parse the WAV PCM yourself so the browser does not resample it. For images, show the image the lab transforms.

Drawing: adapt a study from the iwrzwr archive (`tools.md`). Read colors from the CSS tokens at runtime, redraw on theme change, run at most 30 fps, stop when off screen. With reduced motion or "Pause", draw the finished state at once. The lesson still teaches then.

## Colors

| Token | Job |
|---|---|
| `--ink`, `--paper` | everything by default |
| `--input` (blue) | what the reader controls: sliders, draggable points, pressed buttons, pinned state |
| `--accent` (amber) | the result to notice and any wrong value: the removed tone, the memorizer's mistakes |
| `--ok` (green) | a solved state only: the fixed filter, the truth, true risk 0 |
| `--ink-soft` | context: the true signal, captions, axes |

Read colours from the tokens at runtime in canvas code (`Kit` exposes them, `--ok` included); never hard-code a hex. Every colour cue also has a word, a shape or a line style (a wrong option reads "· not this", not only a strikethrough).

## Math

Write the page as `3-page.src.html`, with formulas as `\( ... \)` inline and `\[ ... \]` for display. Build `3-page.html` from it. Edit only the source:

```bash
node "$LADDER_SKILL/scripts/math.mjs" 3-page.src.html 3-page.html
```

It leaves `<script>` and `<style>` blocks untouched.

The output is native MathML. It needs no runtime library and renders in Chrome, Safari and Firefox. The kit styles it from tokens (`--font-math`, `--text-math`, `--text-math-display`) and gives display math `overflow-x: auto`.

## Delivering

The page lives in the lesson folder and ships with the repository: `3-page/3-page.html` beside `lesson.css`. Do not publish an Artifact unless the user asks for one.

## Checks before delivering

1. The page script parses (`node -e` on the inline script). `math.mjs` reports 0 failed.
2. Drive the lab in a browser: every prediction, the minimum, a typical value, each boundary, the maximum, pin with a match and with a mismatch, three resets in a row, act 2 with a wrong try and a right one, "Try another".
3. If there is sound: play, change a control while playing, stop, play again.
4. Fit: `node "$LADDER_SKILL/scripts/fit.mjs" 3-page/3-page.html` exits 0 (no sideways scroll at 1280, 390 and 360 px) and lists every block wider than the column; only figures and labs may break out, evenly. Look at the page at each width in light and dark: canvas labels not clipped, nothing below 12 px.
5. `grep -n "—"` returns nothing, and no raw px or hex outside `tokens.css` (`grep -nE "#[0-9a-fA-F]{6}" 3-page/*.html 3-page/lab.js`).
6. Impeccable: `"$IMPECCABLE/skill/scripts/impeccable" detect --json 3-page/3-page.html` before and after each design pass. It mixes the two themes when it reads colours statically, so a dark-theme colour scored against white is a false positive; confirm contrast in the rendered page instead.
7. A learner judge (`verification.md`) opens the local `3-page.html` before you deliver, and reports what confused it, bored it, or did not work. Fix what it finds, and judge again until it says "ready".
