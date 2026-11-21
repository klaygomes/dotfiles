# Stage 1: the lesson's prose

Write the way a good teacher talks to one curious person: a natural teacher's voice with a storyteller's playfulness. Think of Andrej Karpathy building something live, or 3Blue1Brown asking "but why would that be true?" before answering. The reader should feel led, not briefed.

Never write in ASD-STE100 or controlled English. Short one-fact sentences in a row read like a manual. Learners described that style as "not natural, not like a human, not educational".

## The voice

- **Talk to the reader.** "You", and "we" when you work something out together. "Let's try it." "You might expect the average to halve it. It doesn't."
- **Vary the rhythm.** Mix long sentences that carry a thought with short ones that land it. A one-word sentence is fine when something surprising happens. Wow.
- **Ask before you tell.** Pose the question the reader should be asking, let it sit for a line, then answer it.
- **Admit surprise and difficulty.** "This part looks like a trick the first time." "Here is the strange bit."
- **Play, lightly.** A wry aside, a name for a thing ("the whine"), an exaggeration the reader enjoys. One or two per section. Never at the cost of a fact.
- **Plain words for ideas, exact words for terms.** "Averaging smooths fast wiggles" first, then "this is a low-pass filter".

## What stays strict

1. **One term for one thing.** Choose the key nouns and verbs on the teacher's sheet, and never swap in a synonym on any rung.
2. **Define every term before you use it**, in a sentence a newcomer can follow, with an example right after.
3. **Concrete before abstract.** Real numbers first, the general rule second, the notation last.
4. **Introduce every picture before anything uses it.** A model the lesson leans on (a wheel, a circle, a curve) gets its own short section that builds it from something the reader already has, before any lab, figure or sentence relies on it. Ask "why this picture?" and answer it in the text. A lab that draws a picture the prose has not introduced yet is a bug.
5. **Every claim is checkable.** Numbers are computed, not guessed. Run the arithmetic before you write it.
6. **No em dashes.** Typographic quotes and apostrophes (“ ” ’), never straight ones outside code and math.
7. **Ask, then show.** A question to the reader comes before any table, figure or sentence that answers it. A figure placed above its question gives the answer away.
8. **Point at what the page shows.** Refer to a section by its title, never by a label the page does not print ("worked example 2"). The page has no chat: concept-check text says "write your answers down".
9. **Write an original course, not a commentary.** Never "the book says", "the book's example", "Section 1.3" or "Chapter 5" in anything the learner reads; say "lesson 5" or "the next lesson". Keep book page references in the sheet only.
10. **Source claims come from the source file** (SKILL.md, Source material). A fact you cannot find in the file is either cut or marked in the sheet's Assumptions as outside the book.

## Rigorous audiences

When the learner wants theory (a textbook on learning theory, an algorithms course), the lesson also carries:

- **Formal statements** after the story has built them: definitions in the book's notation, then propositions or theorems with complete proofs. Group a proof's steps into short paragraphs that each say what changed and why; one sentence per paragraph reads choppy. Spell out every probabilistic step (independence, conditioning, unions) and cite the appendix lemma a step uses. Never overclaim what a proposition proves; point to the chapter that proves the stronger result.
- **Clean-context reviewer per lesson**: after the writer, a fresh agent that sees only the prose and the series glossary reads it as the learner, lists every term or symbol used before it is explained, every formula without a walkthrough, every proof gap and wrong number, then fixes them itself. Template: `docs/reviewer-brief.md` in the series (copy from `assets/series/docs/`).
- **Concept before symbol**: introduce each idea in words with a small number before its formula appears, and never use a term, symbol or result, even inline, before it is explained. The formula walkthrough reads the notation after the idea is clear; it never replaces explaining the idea first.
- **Read every formula aloud**: write as if the reader meets each formula for the first time. After every display formula (and any dense inline one), name each symbol and piece of notation in words (set-builder braces, the colon as "such that", bars as "how many", \(\sim\) as "drawn from", \(\mathbb P\), \(\mathbb E\), subscripts, sums, sup, argmin), read it from the inside out, give the whole formula as one plain sentence in bold, push one tiny number from the story through it, and mirror it in code. A symbol from an earlier lesson gets a one-line reminder the first time it appears in each lesson. A formula followed only by its name or a one-line gloss fails this rule.
- **Python beside the math**: many engineers understand a formula fastest as code. Pair each hard definition, proposition or proof step with a short runnable snippet in a ```python fence (standard library, under about 15 lines, no comments, names that read as the math) that computes the quantity or simulates the claim and prints or asserts the number the prose states. Run every snippet and paste its real output into the prose. Keep each line under 66 characters so it fits the reading column. The kit highlights ```python fences with the standard tokenizer and pseudocode fences by keyword.
- **The algorithm**: pseudocode that matches the book, time and space complexity, and a build-it challenge in the standard library with real starter data and `assert`s you have run against a reference implementation.
- **A concept check**: two or three questions (an edge case, a proof step, a short calculation) whose answers live only in the sheet; the learner answers in chat and gets a rigorous critique before the next lesson starts.
- **End-of-chapter problems**: two or three of the book's own exercises, chosen from `book/map.md`, with a hint ladder in the sheet and never a solution on the page.

Context sections (taxonomies, related fields, history) go after the fix, not between the two lab acts: they delay the payoff.

## The story

Every lesson lives in its series' world (`series.md`) and opens on a bug the reader cannot fix yet. The lesson is the hunt. It ends when the reader fixes the bug, in the lab, with their own hands. Refer back to earlier lessons ("remember the whistle?"), because the series is one journey.

## Shape of the prose (15 to 20 minutes, about 2,000 to 3,000 words)

```mermaid
flowchart TD
  B[The bug<br/>a scene the reader can picture] --> W1[Worked example 1<br/>sample by sample, real numbers]
  W1 --> A1[Lab act 1: explore<br/>predict, then play]
  A1 --> R[The rule, named<br/>with the diagram]
  R --> W2[Worked example 2<br/>the rule breaks or stretches]
  W2 --> D[The derivation<br/>from the book, one step per line]
  D --> P[Deeper idea<br/>poles, limits, the twist]
  P --> A2[Lab act 2: fix the bug<br/>the reader solves it]
  A2 --> M[What people get wrong]
  M --> C[Recap, and the next bug]
```

- **Worked examples** are tables or step lists the reader can follow with a pencil: inputs, each operation, each result. Show at least six samples. Name what the reader should notice before showing it.
- **The derivation** follows the book's notation, one step per line. Each line gets a plain sentence saying what changed and why. Formulas go in `\( ... \)` or `\[ ... \]` for `scripts/math.mjs`.
- **Close on a cliffhanger**: the next bug in the series.

## The teacher's sheet (`1-sheet.md`, never shown to the learner)

```markdown
# <lesson>
Objective: after this, you can ...
Bug: <what goes wrong in the world> · Fix: <what the reader does in act 2>
Key words: <noun> (not <synonym>), <verb> (not <synonym>)
Terms: <term>: <definition> (x3 to x6)
Misconception: <wrong belief> · Why wrong: <one sentence>
Worked examples: 1. <inputs and result> 2. <inputs and result>
Next bug: <cliffhanger>
Assumptions: ...
```

## Gates

1. **Read it aloud.** `python3 -I "$LADDER_SKILL/scripts/readaloud.py" 1-prose.md read-aloud > read-aloud.log` synthesizes each section with `agent-voice speak --words` (code, tables, display math and slots skipped) and logs, per section, the words Whisper heard differently, gaps over 0.6 s inside a sentence, and sentences over 30 words. In the returned words, look for what a listener trips on: words Whisper heard differently from the text (mispronounced or ambiguous), gaps over 0.6 s inside a sentence, and stretches where the pace jumps. Rewrite those sentences. Also rewrite any sentence over about 30 words that has no natural place to breathe. Two findings matter for the narration only: homophones of key words (a "whine" next to a "wine glass" is one word to a listener, so change the simile), and symbols or digits (`÷`, `√`, `≈`, "1,500"), which speech mangles, so the narration spells them out in words. If the user declined the model download, read the prose sentence by sentence as if speaking it, and apply the same test.
2. **A fresh reader.** Spawn a subagent with no context. Brief it only as the audience ("a software engineer with no signal processing background who did lesson 1"). Give it only the prose. Ask it: where did you get lost, where were you bored, which sentence sounded unnatural, which concept had no picture when it needed one, and what is the answer to the opening bug? Fix every point it raises, or say why not.
3. **Book check.** One agent per section range of the source file marks every claim correct, not in the book, or wrong (SKILL.md, Source material). Fix every "wrong".
4. **Grep the key words** from the sheet for their synonyms, and grep for em dashes and straight quotes.
5. **Review stop.** Show the user the prose and the sheet before building the page. The text is cheapest to change here.
