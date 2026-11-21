# Series

Lessons from one source (a book, a course) form a series with one story world. The series lives outside the session scratchpad, so the next session can continue it:

```
~/personal/lessons/<series-slug>/
  series.md                 the world, the cast, what each lesson fixed, the glossary, the next bug
  01-<lesson-slug>/         1-prose.md, 1-sheet.md, 2-diagram.html, 3-page.html, 4-video/
  02-<lesson-slug>/
```

Read `series.md` first. Update it last. Create it with the first lesson.

A series created from `assets/series/` also holds `tokens.css`, `lesson.css`, `_kit/`, `docs/design-tokens.md`, a `TASKS.md` with one checkbox per step per lesson (SKILL.md, Task file), and, for a book or paper, `book/map.md` and `book/notation.md` (SKILL.md, Source material). A series without video says so in a `Rungs:` line under the header.

## series.md

```markdown
# <series title>
Source: <book, authors, edition>
Audience: <who, what they know>
Language: <lesson language>

## The world
<one paragraph: the setting the reader works in, for example "you are building a phone line">

## Lessons
| # | Lesson | Bug | Fix | Page | Status |
|---|---|---|---|---|---|
| 1 | Sampling and aliasing | your whistle comes out at the wrong pitch | sample faster, or filter first | https://claude.ai/artifact/... | needs rebuild |

## Course plan
Every planned lesson, delivered or not, so the index lists the whole course from day one. `_kit/index.py` takes titles from here and each lesson's status from its `TASKS.md` boxes (ready, page built, text drafted, being written, planned, plus n/10 steps), and links whatever exists: the page, or the draft text.
| # | Title | Question |
|---|---|---|
| 1 | Sampling and aliasing | Why does a whistle come out at the wrong pitch? |

## Glossary
<term>: <definition as the lessons define it> (lesson N)

## Next bug
<the cliffhanger the last lesson ended on>
```

- A term keeps the meaning and wording it got in its first lesson. Later lessons reuse it, they do not redefine it.
- The Page column holds the page's path in the repo (for example `01-signals-and-systems/3-page/3-page.html`). Pages are not published as Artifacts unless the user asks.
