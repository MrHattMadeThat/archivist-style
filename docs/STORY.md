# The story: the opening and chapter 1

The words are all in `js/story.js`. This file is the plan behind them: what each part is for, and the rules for
pacing work with story. (The desk's own plan is in `docs/ONBOARDING.md`.)

## What the opening has to do

The first version opened with seven narrator lines about the Natural History Society: 1862, Gesner, 1890, 1906. The
user's verdict: you lose the kids right there. The opening now does three jobs instead, and teaches the Society's
history later, on exhibit cards and in Mr. Harrow's grumbling:

1. **Who you are.** The archivist is a compulsive cataloguer who labels everything, their sandwich included. The joke is
   also the game's skill: who made it, and when.
2. **The theme, as a joke, not a lesson.** Percy Gage sells comet pills on the train. Your one choice is to ask
   *"Which papers? Who says it's poison?"* He can't say. That is sourcing, and nobody calls it that.
3. **A question to pull the player on.** The job letter's P.S. ("do not touch the boxes on the bottom shelf"), Mr.
   Tull who "left suddenly", and later his card in your stuck drawer: Box 17 is missing.

## The calendar (real dates)

| When | What happens |
|---|---|
| Tuesday 17 May 1910, evening | The train (seen from outside, then inside with Mr. Gage); the cab, with the cabman on fog, tides and the King; the museum; Mr. Harrow; the practice paper; the stacks; the stuck drawer; the walk home through King Square; Mrs. Hanlon; Mr. Tull's old room. |
| Wednesday 18 May, morning | Breakfast and the real newspaper (*The Standard*, 18 May 1910): Prof. Blake of the Toronto Observatory says the tail "will scarcely be noticed"; Portland blames a day of accidents on the comet. The walk to work, Mr. Gage again, the newsboy. |
| Wednesday 18 May, the working day | Cases 1–3 (the first stack, Miss Lyle's letter, same paper new question). |
| Wednesday 18 May, about nine | King Square, the crowd waiting for the comet's tail. Nothing happens (true: the comet was beside the sun that night). Mr. Harrow asks whether Mr. Tull left anything behind: show him the card, or don't. |
| Thursday 19 May | Chapter 2 begins: Mr. Mott's letter. |

## The places

- **Union Street, No. 72**: the museum (already built).
- **King Square, Sydney Street and the old burial ground** (area `square`): the hub between home and work. Real: the
  square (1785), its Union Jack paths (1840s), the 1908 bandstand, the Loyalist Burial Ground beside it (1783, oldest
  stone 1784, which runs to Union Street). Three catalogue cards out here.
- **Mrs. Hanlon's boarding house** (area `lodgings`, invented): her kitchen and your room, with Mr. Tull's locked trunk.
- **The train from outside** (area `line`): the opening only.
- Next, when it earns its place: **the City Market** (1876), signposted from King Square ("CHARLOTTE ST. · MARKET") but
  shut for now; the newspaper office for chapter 2; Miss Lyle's school.

Every place has a job in the story. Scenery alone is not a reason to build one.

## Pacing work and story

The rhythm for every day: **story beat → go somewhere → desk work → the world changes → a hook.**

- At most about **six lines of dialogue** before the player does something (walks, chooses, opens something).
- **One desk case at a time** (5–8 tasks, about ten minutes), then back out into the world.
- **Work changes the world**: a letter comes back, a visitor arrives, a place opens, a clue turns up.
- **Every day ends on a question.**

Chapter 1 now has three desk sessions on day 2, each followed by a walk to the stacks and a talk with Mr. Harrow, and
the comet night after them. The practice paper is the only desk work on the first evening.

## The mystery (kept small for now)

Mr. Tull, the archivist before you, left in April without a word and never came back for his trunk. His card: *Box 17
is not on the bottom shelf. Somebody has been in the stacks at night. Say nothing to H. until I am sure.* Mr. Harrow's
letter asks you not to touch the bottom shelf. On the comet night you decide whether to show him the card.

Rules: human and grounded (missing papers, a person who left in a hurry), never supernatural; each chapter turns up one
piece, proven with evidence; the answer is the user's to decide. Nothing in the game yet says what Box 17 held.

## What's invented and what's real

Invented: every named person except the authors of the sources and the people named on the newspaper's front page;
Mrs. Hanlon's house; the crowd's words; the cabman. Real: the places, the dates, the newspaper, the comet and the
pills, the foghorn, the tides, the Reversing Falls, the King's death. Sources: `docs/SOURCES.md`.

## Pass 1 built: cohesion and payoff (2026-12-06, uncommitted)

From `docs/POLISH_PLAN.md`, pass 1. Files: `js/story.js`, `js/world.js` (story hooks only), `js/saves.js`,
`js/desk/paper.js`.

- **The breakfast clipping**: Professor Blake's story in the paper has **✂ Cut out this story** (`openPaper` option
  `clip`). If the student folds the paper without cutting, `DO.clip` keeps it anyway and the narrator says so: the
  comet night needs it. Kept in `G.clips` (saved). Old saves past breakfast count as having it (`hasClip`).
- **The Gage showdown** (stage `comet`): the To do and the hand go to Gage first (`obj`/`goal` may now be functions
  of `(area, game)`); Mr. Harrow sends you to him. Four things to show: Mr. Tull's card, the Portland story, the
  sandwich card (each lets him wriggle, and he asks again), Professor Blake's clipping (the crowd laughs, a woman gets
  her quarter back, `DO.gageGone` walks him off and sets `G.flags.gage`). `talk()` and `look()` now pass the game too.
- **Chapter cards**: `{ do: 'chapter', n, title, when }` shows `#optitle` with the chapter's words over a dark veil
  for 2.3 s; any key or click skips it (after 0.25 s, so a held key doesn't); fades in only without reduced motion.
  Its style is injected by world.js (`#chapter-style`); the opening's "72 Union Street" words are put back after.
- **Mr. Mott's column** (chapter 3 opens on Friday 20 May 1910, the King's funeral): `{ do: 'clipping', clip: 'mott' }`
  opens a clipping (`openPaper` option `clipping`). If the FIRST answer to case 4's "who was better placed?" (task 3)
  was wrong, the column prints Lescarbot's 36 with a LATE NOTE correction, and Mr. Harrow says what corrections are
  for. A footnote on it says Mr. Mott is invented and the 35/36 are real.
- **Captain Rowe's chart** hangs over your desk from `letter5` on (`TX.roweChart`, `drawHarbourChart`, thing
  `rowechart`): schematic, not a copy of a real chart.
- **Recent Accessions** (thing `accessions`, a table case forward in the Entrance Hall's front right): one thing under
  the glass per entry in `STORY.accessions(stage, game)`: Tom's drawing, the comet pills (only if Gage was answered),
  Mott's column, Rowe's bet receipt, Miss Lyle's class report. `placeEarned()` (from `placeCast`) redraws it.
- **Box 17 breadcrumbs** (optional): chapter 2, Mr. Cobb in the basement: Tull borrowed his stacks key in April,
  because his own had gone missing (`flags.tullKey`). Chapter 3, Miss Doucet: the visitors' book, 18 April, "E. Tull.
  In at 10.50 p.m. To the stacks." Nobody signed out; next morning his keys were on Mr. Harrow's desk, all but the
  stacks key (`flags.tullBook`). Nothing says what Box 17 held.
- **Saves**: `clips` (strings) and `flags` (booleans), both lenient; old saves get empty ones. Also fixed: a file
  saved during the comet night's last lines had stage `mott`, which isn't a real stage, so it would not load; it now
  picks up at `fetch4`.
- **For integration with pass 2**: the notebook (patron.js) could list `G.clips` (Blake, Mott) as cards; the chapter
  card plays the `title_phrase` sound; no `?v=` was bumped (world.js, story.js, saves.js changed; paper.js is an ES
  module, so it needs the usual reload).
- Verified 2026-12-06 in the preview with the real frame loop (rAF shim): breakfast cut and not-cut, the showdown
  (wrong, then right, number keys too), Gage walking off, the chapter 2 card timing out and the chapter 3 card skipped
  by a key, both Mott columns, Esc on the clipping (no pause), Cobb's and Doucet's clues, the accessions case's card (2 entries)
  and drawing (5), the chart at `letter5`, save round trips; `node scripts/check.mjs` OK; no console errors from these files.
  Not checked: phone sizes, the chart hidden before `letter5` on screen, a student, the voice reading the new lines.
